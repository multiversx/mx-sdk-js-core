import type { AxiosRequestTransformer } from "axios";
import { getAxios } from "../core/utils";
import { IPagination } from "./interface";
import { NetworkProviderConfig } from "./networkProviderConfig";
import { createUserAgentTransform } from "./userAgent";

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

const setDefaultPostContentType: AxiosRequestTransformer = (data, headers) => {
    headers.setContentType("application/json", false);
    return data;
};

export function createRequestConfigGetter(userAgentPrefix: string, options?: NetworkProviderConfig) {
    const config = { ...defaultAxiosConfig, ...options };
    const axios: typeof import("axios") = getAxios();
    const userAgent =
        typeof window === "undefined" ? createUserAgentTransform(userAgentPrefix, config.clientName) : undefined;
    if (userAgent) {
        config.headers = axios.mergeConfig({}, { headers: config.headers }).headers;
    }

    return (method: "get" | "post"): NetworkProviderConfig => {
        // Axios merges common and method-specific headers before running these transforms.
        const transforms: AxiosRequestTransformer[] = [];
        if (method === "post") transforms.push(setDefaultPostContentType);
        if (userAgent) transforms.push(userAgent);
        if (!transforms.length) return config;

        const serializers = config.transformRequest ?? axios.defaults.transformRequest ?? [];
        return { ...config, transformRequest: transforms.concat(serializers) };
    };
}
