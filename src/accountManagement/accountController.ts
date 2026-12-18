import { Address, BaseController, BaseControllerInput, ErrInvalidArgument, TransactionComputer } from "../core";
import { IAccount, IGasLimitEstimator } from "../core/interfaces";
import { Transaction } from "../core/transaction";
import { TransactionsFactoryConfig } from "../core/transactionsFactoryConfig";
import { UserVerifier } from "../wallet/userVerifier";
import { AccountTransactionsFactory } from "./accountTransactionsFactory";
import { RegisterKeyControllerInput, SaveKeyValueInput, SetGuardianInput } from "./resources";

export class AccountController extends BaseController {
    private factory: AccountTransactionsFactory;

    constructor(options: { chainID: string; gasLimitEstimator?: IGasLimitEstimator }) {
        super({ gasLimitEstimator: options.gasLimitEstimator });
        this.factory = new AccountTransactionsFactory({
            config: new TransactionsFactoryConfig(options),
        });
    }

    /** Approves registration with the sender's Ed25519 key and proves possession of the new key. */
    async createTransactionForRegisteringKey(
        sender: IAccount,
        nonce: bigint,
        options: RegisterKeyControllerInput,
    ): Promise<Transaction> {
        const { newKey } = options;
        const transaction = await this.factory.createTransactionForRegisteringKey(sender.address, options);
        transaction.nonce = nonce;
        const { approval, possession } = new TransactionComputer().computeAccountAuthenticationSigningData(transaction);
        const proof = newKey.sign(possession!);
        if (!newKey.verify(possession!, proof)) {
            throw new ErrInvalidArgument("Invalid proof of possession for the requested key");
        }
        transaction.authentication!.possessionSignature = proof;
        transaction.signature = await sender.sign(approval);
        if (!(await UserVerifier.fromAddress(transaction.sender).verify(approval, transaction.signature))) {
            throw new ErrInvalidArgument("Invalid Ed25519 registration approval");
        }

        return transaction;
    }

    async createTransactionForSavingKeyValue(
        sender: IAccount,
        nonce: bigint,
        options: SaveKeyValueInput & BaseControllerInput,
    ): Promise<Transaction> {
        const transaction = await this.factory.createTransactionForSavingKeyValue(sender.address, options);

        await this.setupAndSignTransaction(transaction, options, nonce, sender);

        return transaction;
    }

    async createTransactionForSettingGuardian(
        sender: IAccount,
        nonce: bigint,
        options: SetGuardianInput & BaseControllerInput,
    ): Promise<Transaction> {
        const transaction = await this.factory.createTransactionForSettingGuardian(sender.address, options);

        await this.setupAndSignTransaction(transaction, options, nonce, sender);

        return transaction;
    }

    async createTransactionForGuardingAccount(
        sender: IAccount,
        nonce: bigint,
        options: { relayer?: Address; gasPrice?: bigint; gasLimit?: bigint },
    ): Promise<Transaction> {
        const transaction = await this.factory.createTransactionForGuardingAccount(sender.address);
        transaction.relayer = options.relayer ?? Address.empty();
        transaction.nonce = nonce;
        await this.setTransactionGasOptions(transaction, options);
        transaction.signature = await sender.signTransaction(transaction);

        return transaction;
    }

    async createTransactionForUnguardingAccount(
        sender: IAccount,
        nonce: bigint,
        options: BaseControllerInput,
    ): Promise<Transaction> {
        const transaction = await this.factory.createTransactionForUnguardingAccount(sender.address, {
            guardian: options.guardian,
        });

        transaction.relayer = options.relayer ?? Address.empty();
        transaction.nonce = nonce;
        this.setVersionAndOptionsForGuardian(transaction);
        await this.setTransactionGasOptions(transaction, options);
        transaction.signature = await sender.signTransaction(transaction);

        return transaction;
    }
}
