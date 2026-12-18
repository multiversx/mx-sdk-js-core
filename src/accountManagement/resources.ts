import { Address } from "../core/address";
import type { AccountKeyPair } from "../wallet/accountSigning";

export type RegisterKeyInput = {
    newKey: Pick<AccountKeyPair, "schemeID" | "publicKey">;
    /** Current on-chain version. Defaults to zero for first registration. */
    policyVersion?: bigint;
    /** Includes the network's approval and possession surcharges. */
    gasLimit: bigint;
    gasPrice?: bigint;
};
export type RegisterKeyControllerInput = RegisterKeyInput & { newKey: Omit<AccountKeyPair, "secretKey"> };
export type SetGuardianInput = { guardianAddress: Address; serviceID: string };
export type SaveKeyValueInput = { keyValuePairs: Map<Uint8Array, Uint8Array> };
