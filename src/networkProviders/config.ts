import { getAxios } from "../core/utils";
import { IPagination } from "./interface";
import { NetworkProviderConfig } from "./networkProviderConfig";

const JSONbig = require("json-bigint")({ constructorAction: "ignore" });

export const defaultAxiosConfig = {
    timeout: 5000,
    // See: https://github.com/axios/axios/issues/983 regarding transformResponse
    transformResponse: [
        function (data: any) {
            return JSONbig.parse(data);
        },
    ],
};

export const defaultPagination: IPagination = {
    from: 0,
    size: 100,
};

export function getPostRequestConfig(config: NetworkProviderConfig): NetworkProviderConfig {
    const transforms = config.transformRequest ?? getAxios().defaults.transformRequest ?? [];
    return {
        ...config,
        transformRequest: [
            (data, headers) => {
                // At this point Axios has merged common, POST and top-level headers.
                headers.setContentType("application/json", false);
                return data;
            },
            ...(Array.isArray(transforms) ? transforms : [transforms]),
        ],
    };
}
