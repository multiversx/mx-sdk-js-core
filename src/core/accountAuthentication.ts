import { sha3_512 } from "@noble/hashes/sha3.js";
import { Address } from "./address";
import { ErrInvalidArgument } from "./errors";
import type { Transaction } from "./transaction";

export const ED25519_APPROVAL_SCHEME_ID = 0xffff0001;

export enum AccountOperation {
    Normal = 1,
    Update = 2,
}

/** Protobuf field 18. Approval is the transaction's top-level signature. */
export interface AccountAuthentication<Bytes = Uint8Array, Version = bigint> {
    formatVersion: number;
    policyVersion: Version;
    schemeID: number;
    publicKey: Bytes;
    operation: AccountOperation;
    requestedSchemeID?: number;
    requestedPublicKey?: Bytes;
    possessionSignature?: Bytes;
}

export type PlainAccountAuthentication = AccountAuthentication<string, string>;

const maxBytes = 16 * 1024;
const maxUint64 = (1n << 64n) - 1n;
const authFields = new Set([
    "formatVersion",
    "policyVersion",
    "schemeID",
    "publicKey",
    "operation",
    "requestedSchemeID",
    "requestedPublicKey",
    "possessionSignature",
]);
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
    check(!("signature" in auth), "nested signature");
    check(auth.formatVersion === 1, "format version");
    check(
        typeof auth.policyVersion === "bigint" && auth.policyVersion >= 0n && auth.policyVersion <= maxUint64,
        "policy version",
    );
    checkKey(auth.schemeID, auth.publicKey);
    if (auth.possessionSignature !== undefined) {
        check(
            auth.possessionSignature instanceof Uint8Array && auth.possessionSignature.length <= maxBytes,
            "possession signature",
        );
    }
    if (auth.operation === AccountOperation.Update) {
        check(auth.policyVersion < maxUint64, "key update policy version");
        checkKey(auth.requestedSchemeID!, auth.requestedPublicKey!);
    } else {
        check(auth.operation === AccountOperation.Normal, "operation");
        check(
            auth.requestedSchemeID === undefined &&
                auth.requestedPublicKey === undefined &&
                auth.possessionSignature === undefined,
            "normal operation fields",
        );
    }
}

export function requireAccountSignatures(auth: AccountAuthentication, signature: Uint8Array) {
    check(!!signature?.length, "approval signature");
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
    check(tx.signature instanceof Uint8Array && tx.signature.length <= maxBytes, "approval signature");
    check(
        tx.guardian.isEmpty() && !tx.guardianSignature.length && tx.relayer.isEmpty() && !tx.relayerSignature.length,
        "legacy fields",
    );
    check(tx.sender.getPublicKey().length === 32 && tx.receiver.getPublicKey().length === 32, "address");
    checkChain(tx.chainID);
    check(Buffer.byteLength(tx.senderUsername) <= 32 && Buffer.byteLength(tx.receiverUsername) <= 32, "username");
    check(tx.data.length <= 64 * 1024, "data length");
    check(tx.value >= 0n && tx.value < 1n << 256n, "value");
    for (const value of [tx.nonce, tx.gasPrice, tx.gasLimit]) {
        check(typeof value === "bigint" && value >= 0n && value <= maxUint64, "nonce or gas range");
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
    const encode = (bytes?: Uint8Array) => (bytes?.length ? Buffer.from(bytes).toString("hex") : undefined);
    return {
        formatVersion: auth.formatVersion,
        policyVersion: auth.policyVersion.toString(),
        schemeID: auth.schemeID,
        publicKey: Buffer.from(auth.publicKey).toString("hex"),
        operation: auth.operation,
        requestedSchemeID: auth.requestedSchemeID || undefined,
        requestedPublicKey: encode(auth.requestedPublicKey),
        possessionSignature: encode(auth.possessionSignature),
    };
}

export function decodeAuthenticationHex(text: string = "") {
    check(
        typeof text === "string" && text.length <= 2 * maxBytes && text.length % 2 === 0 && /^[0-9a-f]*$/i.test(text),
        "hex encoding",
    );
    return Buffer.from(text, "hex");
}

export function fromPlainAuthentication(plain: PlainAccountAuthentication): AccountAuthentication {
    check(!!plain && typeof plain === "object" && Object.keys(plain).every((key) => authFields.has(key)), "fields");
    check(
        typeof plain.policyVersion === "string" && /^(0|[1-9][0-9]{0,19})$/.test(plain.policyVersion),
        "policy version",
    );
    const auth = {
        formatVersion: plain.formatVersion,
        policyVersion: BigInt(plain.policyVersion),
        schemeID: plain.schemeID,
        publicKey: decodeAuthenticationHex(plain.publicKey),
        operation: plain.operation,
        requestedSchemeID: plain.requestedSchemeID,
        requestedPublicKey:
            plain.requestedPublicKey === undefined ? undefined : decodeAuthenticationHex(plain.requestedPublicKey),
        possessionSignature:
            plain.possessionSignature === undefined ? undefined : decodeAuthenticationHex(plain.possessionSignature),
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
