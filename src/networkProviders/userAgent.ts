import type { AxiosRequestTransformer } from "axios";
import { UnknownClientName } from "./constants";

export function createUserAgentTransform(userAgentPrefix: string, clientName?: string): AxiosRequestTransformer {
    if (!clientName) {
        console.log(
            "We recommend providing the `clientName` when instantiating a NetworkProvider (e.g. ProxyNetworkProvider, ApiNetworkProvider). This information will be used for metrics collection and improving our services.",
        );
    }

    const suffix = `${userAgentPrefix}/${clientName || UnknownClientName}`;
    return (data, headers) => {
        const userAgent = headers.get("User-Agent");
        if (userAgent === false || userAgent === null) {
            return data;
        }

        const current = String(userAgent ?? "");
        if (current !== suffix && !current.endsWith(` ${suffix}`)) {
            headers.setUserAgent(current ? `${current} ${suffix}` : suffix, true);
        }
        return data;
    };
}
