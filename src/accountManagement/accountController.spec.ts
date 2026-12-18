import { strict as assert } from "assert";
import { AccountController, AccountTransactionsFactory } from ".";
import { Account } from "../accounts";
import { Transaction, TransactionComputer, TransactionsFactoryConfig } from "../core";
import { ProtoSerializer } from "../proto";
import { vectors } from "../testdata/account-authentication-v1.json";
import { Mnemonic, Secp256k1TestKeyPair, UserSecretKey } from "../wallet";

describe("account key registration", () => {
    const config = new TransactionsFactoryConfig({ chainID: "T" });
    const factory = new AccountTransactionsFactory({ config });
    const controller = new AccountController({ chainID: config.chainID });
    const serializer = new ProtoSerializer();
    const vector = vectors.find((item) => item.name === "registration")!;
    // Public test keys from the Go registration vector.
    const sender = new Account(new UserSecretKey(Uint8Array.from({ length: 32 }, (_, i) => i)));
    const newKey = new Secp256k1TestKeyPair(Buffer.from("00".repeat(31) + "01", "hex"));
    const gasLimit = 100000n;

    it("builds the unsigned Go transaction with public key data alone", async () => {
        const tx = await factory.createTransactionForRegisteringKey(sender.address, {
            newKey: { schemeID: newKey.schemeID, publicKey: newKey.publicKey },
            gasLimit,
        });
        tx.nonce = 8n;
        assert.equal(serializer.serializeTransaction(tx).toString("hex"), vector.unsigned_hex);
        const plain = tx.toSendable();
        assert.equal(plain.signature, undefined);
        assert.equal(plain.authentication.possessionSignature, undefined);
    });

    it("reproduces the signed Go transaction with both signatures", async () => {
        const tx = await controller.createTransactionForRegisteringKey(sender, 8n, { newKey, gasLimit });
        assert.equal(serializer.serializeTransaction(tx).toString("hex"), vector.signed_wire_hex);
        const restored = Transaction.newFromPlainObject(tx.toSendable());
        assert.equal(serializer.serializeTransaction(restored).toString("hex"), vector.signed_wire_hex);
    });

    it("binds both signatures to the current policy, nonce and gas for a replacement", async () => {
        const mnemonic = Mnemonic.fromEntropy(Buffer.alloc(32, 7));
        const account = new Account(mnemonic.deriveKey());
        const { ed25519, secp256k1 } = mnemonic.deriveAccountKeys();
        const tx = await controller.createTransactionForRegisteringKey(account, 9n, {
            newKey: secp256k1,
            policyVersion: 1n,
            gasLimit: 300000n,
            gasPrice: 2000000000n,
        });
        assert.equal(tx.authentication!.policyVersion, 1n);
        assert.equal(tx.nonce, 9n);
        assert.equal(tx.gasLimit, 300000n);
        assert.equal(tx.gasPrice, 2000000000n);
        const computer = new TransactionComputer();
        const { approval, possession } = computer.computeAccountAuthenticationSigningData(tx);
        assert(ed25519.verify(approval, tx.signature));
        assert(secp256k1.verify(possession!, tx.authentication!.possessionSignature!));
        tx.gasLimit++;
        const changed = computer.computeAccountAuthenticationSigningData(tx);
        assert(!ed25519.verify(changed.approval, tx.signature));
        assert(!secp256k1.verify(changed.possession!, tx.authentication!.possessionSignature!));
    });

    it("rejects invalid registration inputs before signing", async () => {
        for (const options of [
            { gasLimit: 0n },
            { gasPrice: 0n },
            { policyVersion: (1n << 64n) - 1n },
            { guardian: sender.address },
            { relayer: sender.address },
            { newKey: { schemeID: 0xffff0001, publicKey: sender.address.getPublicKey() } },
            { newKey: { schemeID: newKey.schemeID, publicKey: new Uint8Array() } },
        ]) {
            await assert.rejects(
                factory.createTransactionForRegisteringKey(sender.address, { newKey, gasLimit, ...options }),
            );
        }
    });

    it("rejects an invalid possession proof or an approval from another account", async () => {
        const badKey = {
            schemeID: newKey.schemeID,
            publicKey: newKey.publicKey,
            sign: () => new Uint8Array(64),
            verify: newKey.verify.bind(newKey),
        };
        const unusedSender = new Account(sender.secretKey);
        unusedSender.sign = async () => assert.fail("Approval requested before checking the possession proof");
        await assert.rejects(
            controller.createTransactionForRegisteringKey(unusedSender, 8n, { newKey: badKey, gasLimit }),
            /possession/,
        );
        const wrongSender = new Account(new UserSecretKey(new Uint8Array(32)));
        wrongSender.sign = sender.sign.bind(sender);
        await assert.rejects(
            controller.createTransactionForRegisteringKey(wrongSender, 8n, { newKey, gasLimit }),
            /approval/,
        );
    });
});
