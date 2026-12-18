import { ed25519 } from "@noble/curves/ed25519.js";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { equalBytes } from "@noble/curves/utils.js";
import { sha256 } from "@noble/hashes/sha2.js";
import {
    accountSigningMessage,
    computeAccountKeyCommitment,
    ED25519_APPROVAL_SCHEME_ID,
} from "../core/accountAuthentication";
import { Address } from "../core/address";
import { ErrInvalidArgument } from "../core/errors";
import { isUint8Array } from "./assertions";
import { UserSecretKey } from "./userKeys";

/** A key pair for the protocol's account approval and proof-of-possession messages. */
export interface AccountKeyPair {
    readonly schemeID: number;
    readonly secretKey: Uint8Array;
    readonly publicKey: Uint8Array;
    sign(message: Uint8Array): Uint8Array;
    verify(message: Uint8Array, signature: Uint8Array): boolean;
}

/** Check the key against the record looked up by the stable Ed25519 address before signing. */
export function assertRegisteredKey(
    chainID: string,
    address: Address,
    key: AccountKeyPair,
    record: { schemeID: number; keyCommitment: Uint8Array },
): void {
    if (
        record.schemeID !== key.schemeID ||
        !isUint8Array(record.keyCommitment) ||
        !equalBytes(record.keyCommitment, computeAccountKeyCommitment(chainID, address, key.schemeID, key.publicKey))
    ) {
        throw new ErrInvalidArgument("Account key does not match the registration");
    }
}

function matchesRole(message: Uint8Array, schemeID: number, role: 1 | 2): boolean {
    return (
        isUint8Array(message) &&
        message.length >= 64 &&
        equalBytes(message, accountSigningMessage(schemeID, role, message.subarray(-64)))
    );
}

/** The existing Ed25519 identity approves registration during the preparation window. */
export class Ed25519ApprovalKeyPair implements AccountKeyPair {
    readonly schemeID = ED25519_APPROVAL_SCHEME_ID;
    readonly #key: UserSecretKey;
    readonly #publicKey: Uint8Array;

    constructor(key: UserSecretKey) {
        this.#key = key;
        this.#publicKey = key.generatePublicKey().valueOf();
    }

    get secretKey() {
        return this.#key.valueOf();
    }

    get publicKey() {
        return Uint8Array.from(this.#publicKey);
    }

    sign(message: Uint8Array) {
        if (!matchesRole(message, this.schemeID, 1)) {
            throw new ErrInvalidArgument("Expected an Ed25519 approval message");
        }
        return this.#key.sign(message);
    }

    verify(message: Uint8Array, signature: Uint8Array) {
        return (
            matchesRole(message, this.schemeID, 1) &&
            isUint8Array(signature) &&
            signature.length === 64 &&
            ed25519.verify(signature, message, this.#publicKey, { zip215: false })
        );
    }
}

/** Only for nodes built with accountcryptotest. Secp256k1 is a stand-in for the future configured key. */
export class Secp256k1TestKeyPair implements AccountKeyPair {
    readonly schemeID = 0xffff0002;
    readonly #secretKey: Uint8Array;
    readonly #publicKey: Uint8Array;

    constructor(secretKey: Uint8Array) {
        if (!isUint8Array(secretKey) || !secp256k1.utils.isValidSecretKey(secretKey)) {
            throw new ErrInvalidArgument("Invalid secp256k1 secret key");
        }
        this.#secretKey = Uint8Array.from(secretKey);
        this.#publicKey = secp256k1.getPublicKey(this.#secretKey, true);
    }

    get secretKey() {
        return this.#secretKey.slice();
    }

    get publicKey() {
        return this.#publicKey.slice();
    }

    private accepts(message: Uint8Array) {
        return matchesRole(message, this.schemeID, 1) || matchesRole(message, this.schemeID, 2);
    }

    sign(message: Uint8Array) {
        if (!this.accepts(message)) {
            throw new ErrInvalidArgument("Expected a secp256k1 test approval or possession message");
        }
        return secp256k1.sign(sha256(message), this.#secretKey, { lowS: true }).toBytes("compact");
    }

    verify(message: Uint8Array, signature: Uint8Array) {
        if (!this.accepts(message) || !isUint8Array(signature) || signature.length !== 64) {
            return false;
        }
        try {
            return secp256k1.verify(signature, sha256(message), this.#publicKey, { lowS: true, format: "compact" });
        } catch {
            // Noble throws when a compact signature contains an out-of-range scalar.
            return false;
        }
    }
}
