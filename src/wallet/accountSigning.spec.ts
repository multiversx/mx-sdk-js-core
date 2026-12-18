import { strict as assert } from "assert";
import { AccountOperation, computeAccountKeyCommitment, Transaction, TransactionComputer } from "../core";
import { accountSigningMessage } from "../core/accountAuthentication";
import profiles from "../testdata/account-signatures-v1.json";
import { DummyMnemonicOf12Words } from "../testutils";
import {
    AccountKeyPair,
    assertRegisteredKey,
    Ed25519ApprovalKeyPair,
    Mnemonic,
    Secp256k1TestKeyPair,
    UserSecretKey,
    UserWallet,
} from ".";

const bytes = (hex: string) => Buffer.from(hex, "hex");

describe("wallet account keys", () => {
    const mnemonic = Mnemonic.fromString(DummyMnemonicOf12Words);
    const passphrase = "wallet test";
    const keys = mnemonic.deriveAccountKeys(1, passphrase);

    it("matches the Go Ed25519 approval and both secp256k1 roles", () => {
        const ed = new Ed25519ApprovalKeyPair(new UserSecretKey(Uint8Array.from({ length: 32 }, (_, i) => i)));
        const secp = new Secp256k1TestKeyPair(bytes("00".repeat(31) + "01"));
        for (const profile of profiles.signatures) {
            const pair: AccountKeyPair = profile.scheme === ed.schemeID ? ed : secp;
            const message = bytes(profile.message_hex);
            const signature = bytes(profile.signature_hex);
            assert.equal(pair.schemeID, profile.scheme);
            assert.deepEqual(Buffer.from(pair.publicKey), bytes(profile.public_key_hex));
            assert(pair.verify(message, signature));
            const generated = pair.sign(message);
            assert(pair.verify(message, generated));
            if (pair === ed) assert.deepEqual(Buffer.from(generated), signature);
            signature[0] ^= 1;
            assert.equal(pair.verify(message, signature), false);
            assert.equal(pair.verify(message, generated.subarray(1)), false);
            message[0] ^= 1;
            assert.equal(pair.verify(message, generated), false);
            assert.throws(() => pair.sign(message));
        }
    });

    it("preserves Ed25519 addresses and derives distinct keys at the same index", () => {
        for (const index of [0, 1, 2 ** 31 - 1]) {
            const pair = mnemonic.deriveAccountKeys(index, passphrase);
            const legacy = mnemonic.deriveKey(index, passphrase);
            assert.deepEqual(pair.ed25519.secretKey, legacy.valueOf());
            assert.equal(pair.address.toBech32(), legacy.generatePublicKey().toAddress().toBech32());
            assert.notDeepEqual(Buffer.from(pair.secp256k1.secretKey), legacy.valueOf());
        }
        assert.equal(
            Buffer.from(keys.ed25519.publicKey).toString("hex"),
            "83b8b31876f8751fdc502ff6d41fd2c2e9e98d8627611eed73623c548e947c98",
        );
        assert.notDeepEqual(keys.secp256k1.publicKey, mnemonic.deriveAccountKeys(0, passphrase).secp256k1.publicKey);
        assert.notDeepEqual(keys.secp256k1.publicKey, mnemonic.deriveAccountKeys(1).secp256k1.publicKey);
        for (const index of [-1, 0.5, 2 ** 31]) assert.throws(() => mnemonic.deriveAccountKeys(index));
    });

    it("matches BIP-32 secp256k1 vectors at m/44'/508'/0'/0'/i'", () => {
        // Calculated independently with Node crypto HMAC-SHA512 and secp256k1 ECDH.
        const vectors = [
            [mnemonic.deriveAccountKeys(), "03fba2651fae343f93fe13f272b0636a899d093dc34ab887be854a42ecba374365"],
            [keys, "03eb4636ea453a5305f5242becfb29b341ce258862c20ef3255de13a18684c884d"],
            [
                mnemonic.deriveAccountKeys(2 ** 31 - 1, passphrase),
                "021a553ea379d9c7afda2eb8f3e4160b17e77cf6068a8fb84cdcc49020a76c5115",
            ],
        ] as const;
        for (const [pair, expected] of vectors) {
            assert.equal(Buffer.from(pair.secp256k1.publicKey).toString("hex"), expected);
        }
    });

    it("restores both keys from an encrypted mnemonic and binds only the commitment to the chain", () => {
        const wallet = UserWallet.fromMnemonic({ mnemonic: mnemonic.toString(), password: "keystore password" });
        const restored = UserWallet.decryptMnemonic(wallet.toJSON(), "keystore password").deriveAccountKeys(
            1,
            passphrase,
        );
        assert.deepEqual(restored.ed25519.secretKey, keys.ed25519.secretKey);
        assert.deepEqual(restored.secp256k1.secretKey, keys.secp256k1.secretKey);
        const commitment = (chain: string, pair: AccountKeyPair) =>
            computeAccountKeyCommitment(chain, keys.address, pair.schemeID, pair.publicKey);
        assert.deepEqual(commitment("D", restored.secp256k1), commitment("D", keys.secp256k1));
        assert.notDeepEqual(commitment("D", restored.secp256k1), commitment("T", keys.secp256k1));
        const record = { schemeID: keys.secp256k1.schemeID, keyCommitment: commitment("D", keys.secp256k1) };
        assertRegisteredKey("D", restored.address, restored.secp256k1, record);
        assert.throws(() => assertRegisteredKey("T", restored.address, restored.secp256k1, record));
        assert.throws(() => assertRegisteredKey("D", restored.address, restored.ed25519, record));
        assert.throws(() =>
            assertRegisteredKey("D", restored.address, mnemonic.deriveAccountKeys(0).secp256k1, record),
        );
    });

    it("returns defensive key copies and excludes secrets from JSON", () => {
        for (const pair of [keys.ed25519, keys.secp256k1]) {
            const original = pair.secretKey;
            const publicKey = pair.publicKey;
            pair.secretKey.fill(0);
            pair.publicKey.fill(0);
            assert.deepEqual(pair.secretKey, original);
            assert.deepEqual(pair.publicKey, publicKey);
            assert.deepEqual(JSON.parse(JSON.stringify(pair)), { schemeID: pair.schemeID });
        }
        assert.throws(() => new Secp256k1TestKeyPair(new Uint8Array(32)));
    });

    it("uses Ed25519 approval and secp256k1 possession for registration, then secp256k1 approval for spending", () => {
        const { address, ed25519, secp256k1 } = keys;
        const computer = new TransactionComputer();
        const tx = new Transaction({
            sender: address,
            receiver: address,
            chainID: "T",
            version: 3,
            gasLimit: 100000n,
            authentication: {
                operation: AccountOperation.Update,
                formatVersion: 1,
                policyVersion: 0n,
                schemeID: ed25519.schemeID,
                publicKey: ed25519.publicKey,
                requestedSchemeID: secp256k1.schemeID,
                requestedPublicKey: secp256k1.publicKey,
            },
        });
        const { approval, possession } = computer.computeAccountAuthenticationSigningData(tx);
        const proof = secp256k1.sign(possession!);
        tx.signature = ed25519.sign(approval);
        tx.authentication!.possessionSignature = proof;
        const registration = Transaction.newFromPlainObject(tx.toSendable());
        assert(ed25519.verify(approval, registration.signature));
        assert(secp256k1.verify(possession!, registration.authentication!.possessionSignature!));
        assert(secp256k1.verify(possession!, proof));
        assert.throws(() => ed25519.sign(possession!));
        assert.throws(() => secp256k1.sign(approval));
        assert.throws(() =>
            ed25519.sign(accountSigningMessage(ed25519.schemeID, 2, bytes(profiles.intent_digest_hex))),
        );
        tx.authentication = {
            formatVersion: 1,
            policyVersion: 1n,
            operation: AccountOperation.Normal,
            schemeID: secp256k1.schemeID,
            publicKey: secp256k1.publicKey,
        };
        tx.nonce++;
        const spend = computer.computeAccountAuthenticationSigningData(tx).approval;
        tx.signature = secp256k1.sign(spend);
        const { signature } = Transaction.newFromPlainObject(tx.toSendable());
        assert(secp256k1.verify(spend, signature));
        assert.equal(secp256k1.verify(spend, proof), false);
        assert.equal(mnemonic.deriveAccountKeys(0).secp256k1.verify(spend, signature), false);
        assert.throws(() => ed25519.sign(spend));
        tx.nonce++;
        assert.equal(secp256k1.verify(computer.computeAccountAuthenticationSigningData(tx).approval, signature), false);
    });
});
