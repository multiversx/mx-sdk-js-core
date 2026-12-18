import { ErrInvalidArgument, IGasLimitEstimator } from "../core";
import {
    AccountOperation,
    ED25519_APPROVAL_SCHEME_ID,
    validateAccountAuthentication,
} from "../core/accountAuthentication";
import { Address } from "../core/address";
import { BaseFactory } from "../core/baseFactory";
import { TRANSACTION_OPTIONS_TX_GUARDED } from "../core/constants";
import { Transaction } from "../core/transaction";
import { RegisterKeyInput, SaveKeyValueInput, SetGuardianInput } from "./resources";

interface IConfig {
    chainID: string;
    minGasLimit: bigint;
    gasLimitPerByte: bigint;
    gasLimitSaveKeyValue: bigint;
    gasLimitPersistPerByte: bigint;
    gasLimitStorePerByte: bigint;
    gasLimitSetGuardian: bigint;
    gasLimitGuardAccount: bigint;
    gasLimitUnguardAccount: bigint;
}

export class AccountTransactionsFactory extends BaseFactory {
    private readonly config: IConfig;

    constructor(options: { config: IConfig; gasLimitEstimator?: IGasLimitEstimator }) {
        super({ config: options.config, gasLimitEstimator: options.gasLimitEstimator });
        this.config = options.config;
    }

    /** Builds an unsigned key update during the Ed25519 registration window. */
    async createTransactionForRegisteringKey(sender: Address, options: RegisterKeyInput): Promise<Transaction> {
        const { newKey, policyVersion = 0n, gasLimit, gasPrice } = options;
        if (
            sender.isSmartContract() ||
            ("guardian" in options && options.guardian) ||
            ("relayer" in options && options.relayer)
        ) {
            throw new ErrInvalidArgument("Key registration does not support contracts, guardians or relayers");
        }
        if (newKey.schemeID === ED25519_APPROVAL_SCHEME_ID) {
            throw new ErrInvalidArgument("Ed25519 is reserved for registration approval");
        }
        if (!gasLimit || gasLimit < 0n || (gasPrice !== undefined && gasPrice <= 0n)) {
            throw new ErrInvalidArgument("Key registration requires a positive gas limit and gas price");
        }

        const transaction = new Transaction({
            sender,
            receiver: sender,
            chainID: this.config.chainID,
            version: 3,
            gasLimit,
            gasPrice,
            authentication: {
                formatVersion: 1,
                policyVersion,
                operation: AccountOperation.Update,
                schemeID: ED25519_APPROVAL_SCHEME_ID,
                publicKey: sender.getPublicKey(),
                requestedSchemeID: newKey.schemeID,
                requestedPublicKey: newKey.publicKey,
            },
        });
        validateAccountAuthentication(transaction);
        return transaction;
    }

    async createTransactionForSavingKeyValue(sender: Address, options: SaveKeyValueInput): Promise<Transaction> {
        const functionName = "SaveKeyValue";
        const keyValueParts = this.computeDataPartsForSavingKeyValue(options.keyValuePairs);
        const dataParts = [functionName, ...keyValueParts];
        const extraGas = this.computeExtraGasForSavingKeyValue(options.keyValuePairs);

        const transaction = new Transaction({
            sender,
            receiver: sender,
            chainID: this.config.chainID,
            gasLimit: 0n,
        });

        this.setTransactionPayload(transaction, dataParts);
        await this.setGasLimit(transaction, undefined, extraGas);

        return transaction;
    }

    private computeExtraGasForSavingKeyValue(keyValuePairs: Map<Uint8Array, Uint8Array>): bigint {
        let extraGas = 0n;

        keyValuePairs.forEach((value, key) => {
            extraGas +=
                this.config.gasLimitPersistPerByte * BigInt(key.length + value.length) +
                this.config.gasLimitStorePerByte * BigInt(value.length);
        });

        return extraGas + this.config.gasLimitSaveKeyValue;
    }

    private computeDataPartsForSavingKeyValue(keyValuePairs: Map<Uint8Array, Uint8Array>): string[] {
        const dataParts: string[] = [];

        keyValuePairs.forEach((value, key) => {
            dataParts.push(...[Buffer.from(key).toString("hex"), Buffer.from(value).toString("hex")]);
        });

        return dataParts;
    }

    async createTransactionForSettingGuardian(sender: Address, options: SetGuardianInput): Promise<Transaction> {
        const dataParts = [
            "SetGuardian",
            options.guardianAddress.toHex(),
            Buffer.from(options.serviceID).toString("hex"),
        ];

        const transaction = new Transaction({
            sender,
            receiver: sender,
            chainID: this.config.chainID,
            gasLimit: 0n,
        });

        this.setTransactionPayload(transaction, dataParts);
        await this.setGasLimit(transaction, undefined, this.config.gasLimitSetGuardian);

        return transaction;
    }

    async createTransactionForGuardingAccount(sender: Address): Promise<Transaction> {
        const dataParts = ["GuardAccount"];

        const transaction = new Transaction({
            sender,
            receiver: sender,
            chainID: this.config.chainID,
            gasLimit: 0n,
        });

        this.setTransactionPayload(transaction, dataParts);
        await this.setGasLimit(transaction, undefined, this.config.gasLimitGuardAccount);

        return transaction;
    }

    async createTransactionForUnguardingAccount(
        sender: Address,
        options: { guardian?: Address },
    ): Promise<Transaction> {
        const dataParts = ["UnGuardAccount"];

        const transaction = new Transaction({
            sender,
            receiver: sender,
            chainID: this.config.chainID,
            gasLimit: 0n,
        });

        if (options.guardian) {
            transaction.guardian = options.guardian;
            transaction.options = TRANSACTION_OPTIONS_TX_GUARDED;
        }

        this.setTransactionPayload(transaction, dataParts);
        await this.setGasLimit(transaction, undefined, this.config.gasLimitUnguardAccount);

        return transaction;
    }
}
