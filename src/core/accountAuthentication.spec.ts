import { ed25519 } from "@noble/curves/ed25519.js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { assert } from "chai";
import { defaultAxiosConfig } from "../networkProviders/config";
import { ProtoSerializer } from "../proto";
import { AccountOperation, accountSigningMessage, computeAccountKeyCommitment } from "./accountAuthentication";
import { Address } from "./address";
import { Transaction } from "./transaction";
import { TransactionComputer } from "./transactionComputer";
import { prepareTransactionForBroadcasting, TransactionOnNetwork } from "./transactionOnNetwork";

// Public fixtures from mx-chain-core-go bfc6a9da7491 and mx-chain-go c9c036937fb8.
const { vectors } = require("../testdata/account-authentication-v1.json");
const profiles = require("../testdata/account-signatures-v1.json");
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
                  policyVersion: 0,
                  operation: AccountOperation.Update,
                  schemeID: 0xffff0001,
                  publicKey: sender.getPublicKey(),
                  requestedSchemeID: 0xffff0002,
                  requestedPublicKey: key,
              }
            : {
                  formatVersion: 1,
                  policyVersion: 1,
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

            const signed = proto.Transaction.decode(bytes(vector.signed_wire_hex)).Authentication;
            tx.authentication!.signature = signed.signature;
            if (signing.possession) {
                tx.authentication!.possessionSignature = signed.possessionSignature;
            }
            assert.deepEqual(computer.computeAccountAuthenticationSigningData(tx), signing);
            assert.equal(hex(serializer.serializeTransaction(tx)), vector.signed_wire_hex);

            const plain = JSON.parse(JSON.stringify(tx.toPlainObject()));
            const restored = Transaction.newFromPlainObject(plain);
            assert.equal(hex(serializer.serializeTransaction(restored)), vector.signed_wire_hex);
            const broadcast = JSON.parse(JSON.stringify(prepareTransactionForBroadcasting(tx)));
            assert.notProperty(broadcast, "signature");
            assert.equal(broadcast.authentication.signature, Buffer.from(signed.signature).toString("base64"));
            for (const parse of [
                TransactionOnNetwork.fromApiHttpResponse,
                TransactionOnNetwork.fromProxyHttpResponse,
            ]) {
                const fetched = parse.call(TransactionOnNetwork, "hash", broadcast);
                assert.deepEqual(fetched.authentication, restored.authentication);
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
            const message = accountSigningMessage(profile.scheme, profile.role, bytes(profiles.intent_digest_hex));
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
        tx.authentication!.policyVersion = Number.MAX_SAFE_INTEGER;
        tx.authentication!.signature = Uint8Array.of(42);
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
        assert.strictEqual(JSON.parse(json).authentication.policyVersion, Number.MAX_SAFE_INTEGER);
        const result = TransactionOnNetwork.fromApiHttpResponse("hash", defaultAxiosConfig.transformResponse[0](json));
        assert.equal(result.nonce, tx.nonce);
        assert.strictEqual(result.authentication!.policyVersion, Number.MAX_SAFE_INTEGER);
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
        tx.authentication!.signature = Uint8Array.of(42);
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
        tx.authentication!.signature = Uint8Array.of(1);
        assert.throws(() => tx.toSendable(), /possession/);
    });

    it("restores unsigned updates and rechecks mutable fields before broadcast", () => {
        const plain = fixture(true).toPlainObject();
        const tx = Transaction.newFromPlainObject(plain);
        assert.throws(() => TransactionOnNetwork.fromApiHttpResponse("hash", plain), /approval/);
        tx.authentication!.signature = Uint8Array.of(1);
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
            { signature: Uint8Array.of(1) },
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
            { policyVersion: -1 },
            { policyVersion: 1.5 },
            { policyVersion: Number.MAX_SAFE_INTEGER + 1 },
            { policyVersion: "1" },
            { formatVersion: 2 },
            { publicKey: Buffer.alloc(0) },
            { signature: Buffer.alloc(16385) },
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
        assert.throws(() => Transaction.newFromPlainObject(plain), /base64/);
    });
});
