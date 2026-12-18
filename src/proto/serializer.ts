import BigNumber from "bignumber.js";
import { bigIntToBuffer } from "../abi/codec/utils";
import { validateAccountAuthentication } from "../core/accountAuthentication";
import { Address } from "../core/address";
import { TRANSACTION_OPTIONS_DEFAULT, TRANSACTION_OPTIONS_TX_GUARDED } from "../core/constants";
import * as errors from "../core/errors";
import { Transaction } from "../core/transaction";

/**
 * Hides away the serialization complexity, for each type of object (e.g. transactions).
 
 * The implementation is non-generic, but practical: there's a pair of `serialize` / `deserialize` method for each type of object.
 */
export class ProtoSerializer {
    /**
     * Serializes a Transaction object to a Buffer. Handles low-level conversion logic and field-mappings as well.
     */
    serializeTransaction(transaction: Transaction, options?: { omitAuthenticationSignatures?: boolean }): Buffer {
        const proto = require("./compiled").proto;

        const protoTransaction = this.convertToProtoMessage(transaction);
        const auth = protoTransaction.Authentication;
        if (auth && options?.omitAuthenticationSignatures) {
            delete protoTransaction.Signature;
            delete auth.possessionSignature;
        }
        const encoded = proto.Transaction.encode(protoTransaction).finish();
        if (auth && encoded.length > 128 * 1024) {
            throw new errors.ErrInvalidArgument("Authenticated transaction exceeds 128 KiB");
        }
        return Buffer.from(encoded);
    }

    private convertToProtoMessage(transaction: Transaction) {
        const proto = require("./compiled").proto;

        const auth = validateAccountAuthentication(transaction);
        // protobufjs accepts decimal strings for uint64. Keep the legacy number encoding unchanged.
        const uint64 = (value: bigint) => (auth ? value.toString() : Number(value));
        const receiverPubkey = transaction.receiver.getPublicKey();
        const senderPubkey = transaction.sender.getPublicKey();

        let protoTransaction = new proto.Transaction({
            // mx-chain-go's serializer handles nonce == 0 differently, thus we treat 0 as "undefined".
            Nonce: transaction.nonce ? uint64(transaction.nonce) : undefined,
            Value: this.serializeTransactionValue(transaction.value),
            RcvAddr: receiverPubkey,
            RcvUserName: transaction.receiverUsername
                ? Buffer.from(transaction.receiverUsername).toString("base64")
                : undefined,
            SndAddr: senderPubkey,
            SndUserName: transaction.senderUsername
                ? Buffer.from(transaction.senderUsername).toString("base64")
                : undefined,
            GasPrice: auth && !transaction.gasPrice ? undefined : uint64(transaction.gasPrice),
            GasLimit: auth && !transaction.gasLimit ? undefined : uint64(transaction.gasLimit),
            Data: transaction.data.length == 0 ? null : transaction.data,
            ChainID: Buffer.from(transaction.chainID),
            Version: transaction.version,
            Signature: auth && !transaction.signature.length ? undefined : transaction.signature,
            // protobufjs encodes explicit defaults, while the Go marshaler omits them.
            Authentication: auth && {
                formatVersion: auth.formatVersion,
                policyVersion: auth.policyVersion ? auth.policyVersion.toString() : undefined,
                schemeID: auth.schemeID,
                publicKey: auth.publicKey,
                operation: auth.operation,
                requestedSchemeID: auth.requestedSchemeID || undefined,
                requestedPublicKey: auth.requestedPublicKey?.length ? auth.requestedPublicKey : undefined,
                possessionSignature: auth.possessionSignature?.length ? auth.possessionSignature : undefined,
            },
        });

        if (transaction.options !== TRANSACTION_OPTIONS_DEFAULT) {
            protoTransaction.Options = transaction.options;
        }

        if (this.isGuardedTransaction(transaction)) {
            protoTransaction.GuardianAddr = new Address(transaction.guardian).getPublicKey();
            protoTransaction.GuardianSignature = transaction.guardianSignature;
        }

        if (this.isRelayedTransaction(transaction)) {
            protoTransaction.Relayer = transaction.relayer?.getPublicKey();
            protoTransaction.RelayerSignature = transaction.relayerSignature;
        }

        return protoTransaction;
    }

    private isRelayedTransaction(transaction: Transaction) {
        return !transaction.relayer.isEmpty();
    }

    /**
     * Custom serialization, compatible with mx-chain-go.
     */
    private serializeTransactionValue(transactionValue: bigint): Buffer {
        let value = new BigNumber(transactionValue.toString());
        if (value.isZero()) {
            return Buffer.from([0, 0]);
        }

        // Will retain the magnitude, as a buffer.
        let buffer = bigIntToBuffer(value);
        // We prepend the "positive" sign marker, in order to be compatible with mx-chain-go's "sign & magnitude" proto-representation (a custom one).
        buffer = Buffer.concat([Buffer.from([0x00]), buffer]);
        return buffer;
    }

    private isGuardedTransaction(transaction: Transaction): boolean {
        const hasGuardian = !transaction.guardian.isEmpty();
        const hasGuardianSignature = transaction.guardianSignature.length > 0;
        return this.isWithGuardian(transaction) && hasGuardian && hasGuardianSignature;
    }

    private isWithGuardian(transaction: Transaction): boolean {
        return (transaction.options & TRANSACTION_OPTIONS_TX_GUARDED) == TRANSACTION_OPTIONS_TX_GUARDED;
    }

    deserializeTransaction(_buffer: Buffer): Transaction {
        // Not needed (yet).
        throw new errors.ErrUnsupportedOperation("deserializeTransaction");
    }
}
