import { ed25519 } from "@noble/curves/ed25519.js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { assert } from "chai";
import { defaultAxiosConfig } from "../networkProviders/config";
import { ProxyNetworkProvider } from "../networkProviders/proxyNetworkProvider";
import { ProtoSerializer } from "../proto";
// Public fixtures from mx-chain-core-go 036ced87eb2b and mx-chain-go 26268f1e8d5d.
import { vectors } from "../testdata/account-authentication-v1.json";
import profiles from "../testdata/account-signatures-v1.json";
import { AccountOperation, accountSigningMessage, computeAccountKeyCommitment } from "./accountAuthentication";
import { Address } from "./address";
import { Transaction } from "./transaction";
import { TransactionComputer } from "./transactionComputer";
import { prepareTransactionForBroadcasting, TransactionOnNetwork } from "./transactionOnNetwork";

const { proto } = require("../proto/compiled");
const serializer = new ProtoSerializer();
const computer = new TransactionComputer();
const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");
const bytes = (text: string) => Buffer.from(text, "hex");

function fixture(update: boolean) {
    const sender = Address.newFromHex(profiles.keys[0].public_key_hex);
    const key = bytes(profiles.keys[1].public_key_hex);
    return new Transaction({
        sender,
        receiver: update ? sender : Address.newFromHex("42".repeat(32)),
        senderUsername: update ? "" : "alice",
        receiverUsername: update ? "" : "bob",
        chainID: "T",
        version: 3,
        nonce: update ? 8n : 7n,
        value: update ? 0n : 12345n,
        gasLimit: update ? 100000n : 75000n,
        data: update ? undefined : Buffer.from("ESDTTransfer@544f4b454e2d616263646566@01"),
        authentication: update
            ? {
                  formatVersion: 1,
                  policyVersion: 0n,
                  operation: AccountOperation.Update,
                  schemeID: 0xffff0001,
                  publicKey: sender.getPublicKey(),
                  requestedSchemeID: 0xffff0002,
                  requestedPublicKey: key,
              }
            : {
                  formatVersion: 1,
                  policyVersion: 1n,
                  operation: AccountOperation.Normal,
                  schemeID: 0xffff0002,
                  publicKey: key,
              },
    });
}

describe("account authentication v1", () => {
    for (const vector of vectors) {
        it(`matches Go unsigned, signed and signing bytes for ${vector.name}`, () => {
            const tx = fixture(vector.name === "registration");
            assert.equal(hex(serializer.serializeTransaction(tx)), vector.unsigned_hex);
            const signing = computer.computeAccountAuthenticationSigningData(tx);
            assert.equal(hex(signing.digest), vector.intent_digest_hex);
            assert.equal(hex(signing.approval), vector.approval_hex);
            assert.equal(signing.possession ? hex(signing.possession) : "", vector.possession_hex);

            const signed = proto.Transaction.decode(bytes(vector.signed_wire_hex));
            tx.signature = signed.Signature;
            if (signing.possession) {
                tx.authentication!.possessionSignature = signed.Authentication.possessionSignature;
                assert.isTrue(ed25519.verify(tx.signature, signing.approval, tx.authentication!.publicKey));
                assert.isTrue(
                    secp256k1.verify(
                        signed.Authentication.possessionSignature,
                        sha256(signing.possession),
                        tx.authentication!.requestedPublicKey!,
                    ),
                );
            } else {
                assert.isTrue(secp256k1.verify(tx.signature, sha256(signing.approval), tx.authentication!.publicKey));
            }
            assert.deepEqual(computer.computeAccountAuthenticationSigningData(tx), signing);
            assert.equal(hex(serializer.serializeTransaction(tx)), vector.signed_wire_hex);

            const plain = JSON.parse(JSON.stringify(tx.toPlainObject()));
            const restored = Transaction.newFromPlainObject(plain);
            assert.equal(hex(serializer.serializeTransaction(restored)), vector.signed_wire_hex);
            const broadcast = JSON.parse(JSON.stringify(prepareTransactionForBroadcasting(tx)));
            assert.equal(broadcast.signature, hex(signed.Signature));
            assert.notProperty(broadcast.authentication, "signature");
            assert.equal(broadcast.authentication.publicKey, hex(signed.Authentication.publicKey));
            assert.strictEqual(broadcast.authentication.policyVersion, signing.possession ? "0" : "1");
            if (signing.possession) {
                assert.equal(
                    broadcast.authentication.requestedPublicKey,
                    hex(signed.Authentication.requestedPublicKey),
                );
                assert.equal(
                    broadcast.authentication.possessionSignature,
                    hex(signed.Authentication.possessionSignature),
                );
            } else {
                assert.notProperty(broadcast.authentication, "requestedSchemeID");
                assert.notProperty(broadcast.authentication, "requestedPublicKey");
                assert.notProperty(broadcast.authentication, "possessionSignature");
            }
            for (const parse of [
                TransactionOnNetwork.fromApiHttpResponse,
                TransactionOnNetwork.fromProxyHttpResponse,
            ]) {
                const fetched = parse.call(TransactionOnNetwork, "hash", broadcast);
                assert.deepEqual(fetched.authentication, restored.authentication);
                assert.deepEqual(fetched.signature, restored.signature);
            }
        });
    }

    it("matches the node commitments and both signature profiles", () => {
        for (const key of profiles.keys) {
            const commitment = computeAccountKeyCommitment(
                bytes(profiles.chain_hex).toString(),
                Address.newFromHex(profiles.account_hex),
                key.scheme,
                bytes(key.public_key_hex),
            );
            assert.equal(hex(commitment), key.commitment_hex);
        }
        for (const profile of profiles.signatures) {
            const { role } = profile;
            if (role !== 1 && role !== 2) {
                throw new Error(`Invalid signature role in fixture: ${role}`);
            }
            const message = accountSigningMessage(profile.scheme, role, bytes(profiles.intent_digest_hex));
            assert.equal(hex(message), profile.message_hex);
            const signature = bytes(profile.signature_hex);
            const key = bytes(profile.public_key_hex);
            if (profile.scheme === 0xffff0001) {
                assert.isTrue(ed25519.verify(signature, message, key));
            } else {
                assert.equal(hex(sha256(message)), profile.digest_hex);
                assert.isTrue(secp256k1.verify(signature, sha256(message), key));
            }
        }
    });

    it("preserves policy version precision in protobuf, plain objects and provider JSON", () => {
        const tx = fixture(false);
        const max = (1n << 64n) - 1n;
        tx.authentication!.policyVersion = max;
        tx.signature = Uint8Array.of(42);
        const wire = serializer.serializeTransaction(tx);
        const decoded = proto.Transaction.decode(wire);
        assert.equal(decoded.Authentication.policyVersion.toString(), tx.authentication!.policyVersion.toString());
        assert.deepEqual(
            serializer.serializeTransaction(
                Transaction.newFromPlainObject(JSON.parse(JSON.stringify(tx.toPlainObject()))),
            ),
            wire,
        );
        const json = JSON.stringify(prepareTransactionForBroadcasting(tx));
        assert.strictEqual(JSON.parse(json).authentication.policyVersion, max.toString());
        const result = TransactionOnNetwork.fromApiHttpResponse("hash", defaultAxiosConfig.transformResponse[0](json));
        assert.equal(result.nonce, tx.nonce);
        assert.strictEqual(result.authentication!.policyVersion, max);
    });

    it("preserves uint64 nonce and gas in protobuf and refuses lossy JSON conversion", () => {
        const tx = fixture(false);
        tx.nonce = (1n << 53n) + 1n;
        tx.gasLimit = (1n << 64n) - 1n;
        tx.gasPrice = tx.gasLimit - 1n;
        const decoded = proto.Transaction.decode(serializer.serializeTransaction(tx));
        assert.equal(decoded.Nonce.toString(), tx.nonce.toString());
        assert.equal(decoded.GasLimit.toString(), tx.gasLimit.toString());
        assert.equal(decoded.GasPrice.toString(), tx.gasPrice.toString());
        assert.throws(() => tx.toPlainObject(), /safe integer/);
        const plain = fixture(false).toPlainObject();
        assert.throws(() => Transaction.newFromPlainObject({ ...plain, nonce: 2 ** 53 }), /nonce/);
    });

    it("rejects noncanonical policy versions and fields forbidden by the node decoder", () => {
        const plain = fixture(false).toPlainObject();
        for (const policyVersion of [null, 1, "", "01", "-1", "+1", "1.0", " 1", "18446744073709551616"]) {
            const authentication = { ...plain.authentication!, policyVersion } as any;
            assert.throws(() => Transaction.newFromPlainObject({ ...plain, authentication }), /policy version/);
        }
        for (const fields of [
            { signature: "aa" },
            { unknown: true },
            { requestedSchemeID: 0 },
            { requestedPublicKey: "" },
            { possessionSignature: "" },
        ]) {
            const authentication = { ...plain.authentication!, ...fields };
            assert.throws(() => Transaction.newFromPlainObject({ ...plain, authentication }), /authentication/);
        }
        const update = fixture(true);
        update.authentication!.policyVersion = (1n << 64n) - 1n;
        assert.throws(() => computer.computeAccountAuthenticationSigningData(update), /policy version/);
    });

    it("validates hex before decoding keys, approvals and proofs", () => {
        const plain = fixture(true).toPlainObject();
        for (const invalid of ["a", "abzz", "AQ==", "aa".repeat(16385)]) {
            assert.throws(() => Transaction.newFromPlainObject({ ...plain, signature: invalid }), /hex/);
            for (const field of ["publicKey", "requestedPublicKey", "possessionSignature"]) {
                const authentication = { ...plain.authentication!, [field]: invalid };
                assert.throws(() => Transaction.newFromPlainObject({ ...plain, authentication }), /hex/);
            }
        }
        const tx = Transaction.newFromPlainObject({ ...plain, signature: "AB".repeat(16384) });
        assert.equal(tx.signature.length, 16384);
        assert.equal(tx.signature[0], 0xab);
    });

    it("sends the signed transaction unchanged to the cost endpoint, including nonce zero", async () => {
        const tx = fixture(true);
        tx.nonce = 0n;
        tx.signature = Uint8Array.of(0xab);
        tx.authentication!.possessionSignature = Uint8Array.of(0xcd);
        const expected = tx.toSendable();
        const provider = new ProxyNetworkProvider("http://localhost", { clientName: "sdk-tests" });
        provider.doPostGeneric = async (url, body) => {
            assert.equal(url, "transaction/cost");
            assert.deepEqual(body, expected);
            return { txGasUnits: 123 };
        };
        assert.equal((await provider.estimateTransactionCost(tx)).gasLimit, 123);
        const simulated = TransactionOnNetwork.fromSimulateResponse(tx, {});
        assert.deepEqual(simulated.signature, tx.signature);
        assert.deepEqual(simulated.authentication, tx.authentication);
    });

    it("omits zero protobuf fields and binds both signing roles to the requested key", () => {
        const tx = fixture(true);
        tx.nonce = tx.gasLimit = tx.gasPrice = 0n;
        const decoded = proto.Transaction.decode(serializer.serializeTransaction(tx));
        for (const field of ["Nonce", "GasLimit", "GasPrice", "Signature"]) {
            assert.isFalse(Object.prototype.hasOwnProperty.call(decoded, field));
        }
        assert.isFalse(Object.prototype.hasOwnProperty.call(decoded.Authentication, "policyVersion"));
        const before = computer.computeAccountAuthenticationSigningData(tx);
        tx.authentication!.requestedPublicKey![1] ^= 1;
        const after = computer.computeAccountAuthenticationSigningData(tx);
        assert.notDeepEqual(before.approval, after.approval);
        assert.notDeepEqual(before.possession, after.possession);
    });

    it("keeps nonce and gas fields numeric in plain and broadcast transactions", () => {
        const tx = fixture(false);
        tx.nonce = tx.gasPrice = tx.gasLimit = BigInt(Number.MAX_SAFE_INTEGER);
        tx.signature = Uint8Array.of(42);
        for (const plain of [tx.toPlainObject(), prepareTransactionForBroadcasting(tx)]) {
            assert.strictEqual(plain.nonce, Number.MAX_SAFE_INTEGER);
            assert.strictEqual(plain.gasPrice, Number.MAX_SAFE_INTEGER);
            assert.strictEqual(plain.gasLimit, Number.MAX_SAFE_INTEGER);
        }
    });

    it("rejects malformed keys and mixed signatures at the conversion boundary", () => {
        const tx = fixture(true);
        assert.throws(() => computeAccountKeyCommitment("", tx.sender, 1, Uint8Array.of(1)));
        assert.throws(() => computeAccountKeyCommitment("T", tx.sender, 0, Uint8Array.of(1)));
        assert.throws(() => computeAccountKeyCommitment("T", tx.sender, 1, Buffer.alloc(16385)));
        assert.throws(() => Transaction.newFromPlainObject({ ...tx.toPlainObject(), signature: "zz" }));
        tx.authentication!.requestedPublicKey = undefined;
        assert.throws(() => computer.computeAccountAuthenticationSigningData(tx), /public key/);
    });

    it("blocks legacy signing and incomplete broadcasts", () => {
        const tx = fixture(true);
        assert.throws(() => computer.computeBytesForSigning(tx), /computeAccountAuthenticationSigningData/);
        assert.throws(() => computer.computeHashForSigning(tx), /computeAccountAuthenticationSigningData/);
        assert.throws(() => computer.computeBytesForVerifying(tx), /computeAccountAuthenticationSigningData/);
        assert.throws(() => prepareTransactionForBroadcasting(tx), /approval/);
        tx.signature = Uint8Array.of(1);
        assert.deepEqual(tx.toSendable(), tx.toPlainObject());
        assert.throws(() => prepareTransactionForBroadcasting(tx), /possession/);
    });

    it("restores unsigned updates and rechecks mutable fields before broadcast", () => {
        const plain = fixture(true).toPlainObject();
        const tx = Transaction.newFromPlainObject(plain);
        assert.throws(() => TransactionOnNetwork.fromApiHttpResponse("hash", plain), /approval/);
        tx.signature = Uint8Array.of(1);
        tx.authentication!.possessionSignature = Uint8Array.of(2);
        tx.value = 1n;
        assert.throws(() => tx.toSendable(), /key update/);
        assert.throws(() => Transaction.newFromPlainObject({ ...plain, value: "1" }), /key update/);
        plain.authentication!.schemeID = 0;
        assert.throws(() => Transaction.newFromPlainObject(plain), /scheme ID/);
    });

    it("rejects malformed, oversized and mixed envelopes before signing", () => {
        for (const fields of [
            { version: 2 },
            { options: 1 },
            { signature: Buffer.alloc(16385) },
            { guardianSignature: Uint8Array.of(1) },
            { relayerSignature: Uint8Array.of(1) },
            { guardian: fixture(false).sender },
            { relayer: fixture(false).sender },
            { chainID: "x".repeat(33) },
            { nonce: -1n },
            { gasPrice: 1n << 64n },
            { value: 1n << 256n },
            { data: Buffer.alloc(65537) },
            { senderUsername: "é".repeat(17) },
        ]) {
            assert.throws(() =>
                computer.computeAccountAuthenticationSigningData(Object.assign(fixture(false), fields)),
            );
        }
        for (const fields of [
            { operation: 0 },
            { schemeID: 0 },
            { schemeID: 2 ** 32 },
            { policyVersion: -1n },
            { policyVersion: 1n << 64n },
            { policyVersion: 1.5 },
            { policyVersion: Number.MAX_SAFE_INTEGER + 1 },
            { policyVersion: "1" },
            { formatVersion: 2 },
            { publicKey: Buffer.alloc(0) },
            { signature: Uint8Array.of(1) },
            { requestedSchemeID: 1 },
            { possessionSignature: Uint8Array.of(1) },
        ]) {
            const tx = fixture(false);
            Object.assign(tx.authentication!, fields);
            assert.throws(() => serializer.serializeTransaction(tx));
        }
        for (const fields of [
            { value: 1n },
            { receiver: fixture(false).receiver },
            { data: Uint8Array.of(1) },
            { receiverUsername: "bob" },
        ]) {
            assert.throws(() => serializer.serializeTransaction(Object.assign(fixture(true), fields)));
        }
        const plain = fixture(true).toPlainObject();
        plain.authentication!.publicKey = "!!!!";
        assert.throws(() => Transaction.newFromPlainObject(plain), /hex/);
    });
});
