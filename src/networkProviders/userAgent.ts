import { getAxios } from "../core/utils";
import { UnknownClientName } from "./constants";
import { NetworkProviderConfig } from "./networkProviderConfig";

export function extendUserAgentIfBackend(userAgentPrefix: string, config: NetworkProviderConfig) {
    if (isBackend()) {
        extendUserAgent(userAgentPrefix, config);
    }
}

function extendUserAgent(userAgentPrefix: string, config: NetworkProviderConfig) {
    if (!config.clientName) {
        console.log(
            "We recommend providing the `clientName` when instantiating a NetworkProvider (e.g. ProxyNetworkProvider, ApiNetworkProvider). This information will be used for metrics collection and improving our services.",
        );
    }

    const suffix = `${userAgentPrefix}/${config.clientName || UnknownClientName}`;
    const axios: typeof import("axios") = getAxios();
    config.headers = axios.mergeConfig({}, { headers: config.headers }).headers;
    const transforms = config.transformRequest ?? axios.defaults.transformRequest ?? [];

    // Axios has merged common, method-specific and top-level headers by the time transforms run.
    config.transformRequest = [
        (data, headers) => {
            const userAgent = headers.get("User-Agent");
            if (userAgent === false || userAgent === null) {
                return data;
            }

            const current = String(userAgent ?? "");
            if (current !== suffix && !current.endsWith(` ${suffix}`)) {
                headers.setUserAgent(current ? `${current} ${suffix}` : suffix, true);
            }
            return data;
        },
        ...(Array.isArray(transforms) ? transforms : [transforms]),
    ];
}

function isBackend(): boolean {
    return typeof window === "undefined";
}
