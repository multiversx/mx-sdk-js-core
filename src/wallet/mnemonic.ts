import { HDKey } from "@scure/bip32";
import { derivePath } from "ed25519-hd-key";
import { Address } from "../core/address";
import { ErrBadMnemonicEntropy, ErrInvalidArgument, ErrWrongMnemonic } from "../core/errors";
import { Ed25519ApprovalKeyPair, Secp256k1TestKeyPair } from "./accountSigning";
import { UserSecretKey } from "./userKeys";

const MNEMONIC_STRENGTH = 256;
const BIP44_DERIVATION_PREFIX = "m/44'/508'/0'/0'";
const HARDENED_OFFSET = 0x80000000;

let bip39: any;

// Load bip39 when needed
function loadBip39() {
    if (!bip39) {
        try {
            bip39 = require("bip39");
        } catch (error) {
            throw new Error("bip39 is required but not installed. Please install 'bip39' to use mnemonic features.");
        }
    }
}

export class Mnemonic {
    private readonly text: string;

    private constructor(text: string) {
        this.text = text;
    }

    static generate(): Mnemonic {
        loadBip39();
        const text = bip39.generateMnemonic(MNEMONIC_STRENGTH);
        return new Mnemonic(text);
    }

    static fromString(text: string) {
        loadBip39();
        text = text.trim();

        Mnemonic.assertTextIsValid(text);
        return new Mnemonic(text);
    }

    static fromEntropy(entropy: Uint8Array): Mnemonic {
        loadBip39();
        try {
            const text = bip39.entropyToMnemonic(Buffer.from(entropy));
            return new Mnemonic(text);
        } catch (err: any) {
            throw new ErrBadMnemonicEntropy(err);
        }
    }

    public static assertTextIsValid(text: string) {
        loadBip39();
        let isValid = bip39.validateMnemonic(text);

        if (!isValid) {
            throw new ErrWrongMnemonic();
        }
    }

    private getDerivationPath(addressIndex: number): string {
        // The index is hardened (index + 2^31) and serialized on 32 bits, so it must be lower than 2^31.
        // Also, it must be a number: e.g. the string "0'/1" would be inserted as such in the derivation path (adding a level).
        if (!Number.isSafeInteger(addressIndex) || addressIndex < 0 || addressIndex >= HARDENED_OFFSET) {
            const type = typeof addressIndex === "number" ? "" : ` (${typeof addressIndex})`;
            throw new ErrInvalidArgument(`invalid address index: ${String(addressIndex)}${type}`);
        }
        return `${BIP44_DERIVATION_PREFIX}/${addressIndex}'`;
    }

    deriveKey(addressIndex: number = 0, password: string = ""): UserSecretKey {
        const path = this.getDerivationPath(addressIndex);
        loadBip39();
        const seed: Buffer = bip39.mnemonicToSeedSync(this.text, password);
        try {
            return deriveEd25519Key(seed, path);
        } finally {
            seed.fill(0);
        }
    }

    /** Derive both accountcryptotest keys at the same path using curve-specific master keys. */
    deriveAccountKeys(addressIndex: number = 0, password: string = "") {
        const path = this.getDerivationPath(addressIndex);
        loadBip39();
        const seed: Buffer = bip39.mnemonicToSeedSync(this.text, password);
        try {
            const ed25519 = new Ed25519ApprovalKeyPair(deriveEd25519Key(seed, path));
            const secp256k1 = deriveSecp256k1TestKey(seed, path);
            return { address: new Address(ed25519.publicKey), ed25519, secp256k1 };
        } finally {
            seed.fill(0);
        }
    }

    getWords(): string[] {
        return this.text.split(" ");
    }

    getEntropy(): Uint8Array {
        loadBip39();
        const entropy = bip39.mnemonicToEntropy(this.text);
        return Buffer.from(entropy, "hex");
    }

    toString(): string {
        return this.text;
    }
}

function deriveEd25519Key(seed: Buffer, path: string): UserSecretKey {
    return new UserSecretKey(derivePath(path, seed.toString("hex")).key);
}

function deriveSecp256k1TestKey(seed: Buffer, path: string): Secp256k1TestKeyPair {
    const master = HDKey.fromMasterSeed(seed);
    let child: HDKey | undefined;
    try {
        child = master.derive(path);
        if (!child.privateKey) {
            throw new ErrInvalidArgument("Missing derived secp256k1 private key");
        }
        return new Secp256k1TestKeyPair(child.privateKey);
    } finally {
        child?.wipePrivateData();
        master.wipePrivateData();
    }
}
