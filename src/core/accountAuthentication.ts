import { sha3_512 } from "@noble/hashes/sha3.js";
import BigNumber from "bignumber.js";
import { Address } from "./address";
import { ErrInvalidArgument } from "./errors";
import type { Transaction } from "./transaction";

export enum AccountOperation {
    Normal = 1,
    Update = 2,
}

/** Nested protobuf field 18. Byte fields use base64 in plain objects. */
export interface AccountAuthentication<Bytes = Uint8Array> {
    formatVersion: number;
    policyVersion: number;
    schemeID: number;
    publicKey: Bytes;
    signature?: Bytes;
    operation: AccountOperation;
    requestedSchemeID?: number;
    requestedPublicKey?: Bytes;
    possessionSignature?: Bytes;
}

export type PlainAccountAuthentication = AccountAuthentication<string>;

const maxBytes = 16 * 1024;
const scope = 1;

function check(valid: boolean, field: string) {
    if (!valid) {
        throw new ErrInvalidArgument(`Invalid account authentication ${field}`);
    }
}

function checkKey(schemeID: number, publicKey: Uint8Array) {
    check(Number.isInteger(schemeID) && schemeID > 0 && schemeID <= 0xffffffff, "scheme ID");
    check(publicKey instanceof Uint8Array && publicKey.length > 0 && publicKey.length <= maxBytes, "public key");
}

function checkChain(chainID: string) {
    const length = Buffer.byteLength(chainID);
    check(length > 0 && length <= 32, "chain ID");
}

function checkAuthentication(auth: AccountAuthentication) {
    check(auth.formatVersion === 1, "format version");
    check(Number.isSafeInteger(auth.policyVersion) && auth.policyVersion >= 0, "policy version");
    checkKey(auth.schemeID, auth.publicKey);
    for (const signature of [auth.signature, auth.possessionSignature]) {
        if (signature !== undefined) {
            check(signature instanceof Uint8Array && signature.length <= maxBytes, "signature");
        }
    }
    if (auth.operation === AccountOperation.Update) {
        checkKey(auth.requestedSchemeID!, auth.requestedPublicKey!);
    } else {
        check(auth.operation === AccountOperation.Normal, "operation");
        check(
            (auth.requestedSchemeID ?? 0) === 0 &&
                !auth.requestedPublicKey?.length &&
                !auth.possessionSignature?.length,
            "normal operation fields",
        );
    }
}

export function requireAccountSignatures(auth: AccountAuthentication) {
    check(!!auth.signature?.length, "approval signature");
    if (auth.operation === AccountOperation.Update) {
        check(!!auth.possessionSignature?.length, "possession signature");
    }
}

export function validateAccountAuthentication(tx: Transaction) {
    if (tx.authentication) {
        checkAuthentication(tx.authentication);
        checkAuthenticatedTransactionFields(tx);
    }
    return tx.authentication;
}

export function checkAuthenticatedTransactionFields(tx: Transaction) {
    check(tx.version === 3 && tx.options === 0, "transaction version or options");
    check(
        !tx.signature.length &&
            tx.guardian.isEmpty() &&
            !tx.guardianSignature.length &&
            tx.relayer.isEmpty() &&
            !tx.relayerSignature.length,
        "legacy fields",
    );
    check(tx.sender.getPublicKey().length === 32 && tx.receiver.getPublicKey().length === 32, "address");
    checkChain(tx.chainID);
    check(Buffer.byteLength(tx.senderUsername) <= 32 && Buffer.byteLength(tx.receiverUsername) <= 32, "username");
    check(tx.data.length <= 64 * 1024, "data length");
    check(tx.value >= 0n && tx.value < 1n << 256n, "value");
    // Protobuf silently wraps out-of-range values and the SDK encodes these fields as numbers.
    for (const value of [tx.nonce, tx.gasPrice, tx.gasLimit]) {
        check(value >= 0n && value <= Number.MAX_SAFE_INTEGER, "nonce or gas range");
    }
    if (tx.authentication?.operation === AccountOperation.Update) {
        check(
            tx.sender.getPublicKey().equals(tx.receiver.getPublicKey()) &&
                tx.value === 0n &&
                !tx.data.length &&
                !tx.senderUsername &&
                !tx.receiverUsername,
            "key update",
        );
    }
}

export function toPlainAuthentication(auth: AccountAuthentication): PlainAccountAuthentication {
    const encode = (bytes?: Uint8Array) => (bytes?.length ? Buffer.from(bytes).toString("base64") : undefined);
    return {
        formatVersion: auth.formatVersion,
        policyVersion: auth.policyVersion,
        schemeID: auth.schemeID,
        publicKey: Buffer.from(auth.publicKey).toString("base64"),
        operation: auth.operation,
        signature: encode(auth.signature),
        requestedSchemeID: auth.requestedSchemeID || undefined,
        requestedPublicKey: encode(auth.requestedPublicKey),
        possessionSignature: encode(auth.possessionSignature),
    };
}

export function fromPlainAuthentication(plain: PlainAccountAuthentication): AccountAuthentication {
    function decode(text: string) {
        check(typeof text === "string" && text.length <= 4 * Math.ceil(maxBytes / 3), "base64 length");
        const bytes = Buffer.from(text, "base64");
        check(bytes.toString("base64") === text, "base64 encoding");
        return bytes;
    }
    const auth = {
        formatVersion: plain.formatVersion,
        // The providers' JSON parser wraps even safe 16-digit integers in BigNumber.
        policyVersion: BigNumber.isBigNumber(plain.policyVersion) ? Number(plain.policyVersion) : plain.policyVersion,
        schemeID: plain.schemeID,
        publicKey: decode(plain.publicKey),
        operation: plain.operation,
        signature: plain.signature === undefined ? undefined : decode(plain.signature),
        requestedSchemeID: plain.requestedSchemeID,
        requestedPublicKey: plain.requestedPublicKey === undefined ? undefined : decode(plain.requestedPublicKey),
        possessionSignature: plain.possessionSignature === undefined ? undefined : decode(plain.possessionSignature),
    };
    checkAuthentication(auth);
    return auth;
}

function schemeBytes(id: number) {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32BE(id);
    return bytes;
}

/** SHA3-512 commitment to an account key on a specific chain. */
export function computeAccountKeyCommitment(
    chainID: string,
    account: Address,
    schemeID: number,
    publicKey: Uint8Array,
): Uint8Array {
    checkChain(chainID);
    check(account.getPublicKey().length === 32, "account");
    checkKey(schemeID, publicKey);
    function prefixed(bytes: Uint8Array) {
        const length = Buffer.alloc(2);
        length.writeUInt16BE(bytes.length);
        return Buffer.concat([length, bytes]);
    }
    return sha3_512(
        Buffer.concat([
            Buffer.from("MX-ACCOUNT-KEY-v1"),
            Buffer.from([scope]),
            prefixed(Buffer.from(chainID)),
            account.getPublicKey(),
            schemeBytes(schemeID),
            prefixed(publicKey),
        ]),
    );
}

export function accountSigningMessage(schemeID: number, role: 1 | 2, digest: Uint8Array): Uint8Array {
    return Buffer.concat([
        Buffer.from("MX-ACCOUNT-SIGN-v1"),
        Buffer.from([scope, role]),
        schemeBytes(schemeID),
        digest,
    ]);
}

export function accountSigningData(auth: AccountAuthentication, unsigned: Uint8Array) {
    const digest = sha3_512(Buffer.concat([Buffer.from("MX-TX-AUTH-v1"), Buffer.from([scope]), unsigned]));
    return {
        digest,
        approval: accountSigningMessage(auth.schemeID, 1, digest),
        possession:
            auth.operation === AccountOperation.Update
                ? accountSigningMessage(auth.requestedSchemeID!, 2, digest)
                : undefined,
    };
}
