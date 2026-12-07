import axios, { AxiosHeaders, type AxiosAdapter } from "axios";
import { assert } from "chai";
import { ApiNetworkProvider } from "./apiNetworkProvider";
import { NetworkProviderConfig } from "./networkProviderConfig";
import { ProxyNetworkProvider } from "./proxyNetworkProvider";

describe("test user agent of network providers", function () {
    before(function () {
        if (typeof window !== "undefined") {
            this.skip();
        }
    });

    const providers = [
        { Provider: ApiNetworkProvider, name: "api" },
        { Provider: ProxyNetworkProvider, name: "proxy" },
    ];

    // The adapter sees the final headers after Axios merges defaults and runs request transforms.
    const echoHeaders: AxiosAdapter = async (request) => ({
        config: request,
        status: 200,
        statusText: "OK",
        headers: {},
        data: JSON.stringify({ data: request.headers.toJSON() }),
    });

    for (const { Provider, name } of providers) {
        async function getHeaders(config: NetworkProviderConfig = {}, method: "get" | "post" = "get") {
            const provider = new Provider("https://example.invalid", { ...config, adapter: echoHeaders });
            const response =
                method === "get" ? await provider.doGetGeneric("test") : await provider.doPostGeneric("test", {});
            return new AxiosHeaders(name === "api" ? response.data : response);
        }

        it(`uses the client name or unknown on ${name} requests`, async function () {
            assert.equal((await getHeaders()).get("User-Agent"), `multiversx-sdk/${name}/unknown`);
            assert.equal((await getHeaders({ clientName: "test" })).get("User-Agent"), `multiversx-sdk/${name}/test`);
        });

        it(`resolves shared request transforms for each ${name} request`, async function () {
            const original = axios.defaults.transformRequest;
            const bodies: unknown[] = [];
            const adapter: AxiosAdapter = (request) => {
                bodies.push(request.data);
                return echoHeaders(request);
            };
            const config = { clientName: "test", adapter };
            try {
                axios.defaults.transformRequest = () => "first";
                const provider = new Provider("https://example.invalid", config);
                const custom = new Provider("https://example.invalid", { ...config, transformRequest: () => "custom" });
                await provider.doPostGeneric("test", {});

                axios.defaults.transformRequest = [() => "second", (data) => `${data}-transformed`];
                await provider.doGetGeneric("test");
                await provider.doPostGeneric("test", {});
                await custom.doPostGeneric("test", {});
                assert.deepEqual(bodies, ["first", "second-transformed", "second-transformed", "custom"]);
            } finally {
                axios.defaults.transformRequest = original;
            }
        });

        for (const value of [false, null]) {
            it(`omits the user agent when set to ${value} on ${name} requests`, async function () {
                const raw = { "user-agent": value };
                const group = new AxiosHeaders(raw);
                for (const headers of [raw, group, { common: group }]) {
                    for (const method of ["get", "post"] as const) {
                        assert.isFalse((await getHeaders({ clientName: "test", headers }, method)).has("User-Agent"));
                    }
                }

                const config = { clientName: "test", headers: { get: group } };
                assert.isFalse((await getHeaders(config)).has("User-Agent"));
                assert.equal((await getHeaders(config, "post")).get("User-Agent"), `multiversx-sdk/${name}/test`);
            });
        }

        it(`preserves common, method-specific and flat headers on ${name} requests`, async function () {
            const common = { Authorization: "Bearer fixture", "user-agent": "shared/1" };
            const get = { "X-Read": "read" };
            const post = { "X-Write": "write", "USER-AGENT": "writer/1" };
            const headers = {
                common: new AxiosHeaders(common),
                get: new AxiosHeaders(get),
                post: new AxiosHeaders(post),
                "X-Flat": "flat",
            };
            // Axios also accepts plain method maps at runtime.
            const plain = { common, get, post, "X-Flat": "flat" } as unknown as NetworkProviderConfig["headers"];

            for (const input of [headers, plain]) {
                const config = { clientName: "test", headers: input };
                const read = await getHeaders(config);
                const write = await getHeaders(config, "post");
                for (const result of [read, write]) {
                    assert.equal(result.get("Authorization"), "Bearer fixture");
                    assert.equal(result.get("X-Flat"), "flat");
                    for (const group of ["common", "get", "post"]) assert.isFalse(result.has(group));
                }
                assert.equal(read.get("X-Read"), "read");
                assert.isFalse(read.has("X-Write"));
                assert.equal(write.get("X-Write"), "write");
                assert.isFalse(write.has("X-Read"));
                assert.equal(read.get("User-Agent"), `shared/1 multiversx-sdk/${name}/test`);
                assert.equal(write.get("User-Agent"), `writer/1 multiversx-sdk/${name}/test`);
            }
            assert.equal(common["user-agent"], "shared/1");
            assert.equal(headers.post.get("User-Agent"), "writer/1");
        });

        it(`keeps the top-level user agent ahead of method defaults on ${name} requests`, async function () {
            const config: NetworkProviderConfig = {
                clientName: "test",
                headers: { post: new AxiosHeaders({ "User-Agent": "writer/1" }), "user-agent": "app/1" },
                transformRequest(data, headers) {
                    headers.set("X-Seen-Agent", headers.get("User-Agent"));
                    return JSON.stringify(data);
                },
            };
            const result = await getHeaders(config, "post");
            assert.equal(result.get("X-Seen-Agent"), `app/1 multiversx-sdk/${name}/test`);
            assert.equal(result.get("User-Agent"), result.get("X-Seen-Agent"));
        });

        it(`appends once to flat headers reused by ${name} requests`, async function () {
            const raw = { "user-agent": "my-app/1", "X-Api-Key": "key" };
            for (const headers of [raw, new AxiosHeaders(raw)]) {
                const config = { clientName: "test", headers };
                for (const method of ["get", "post"] as const) {
                    const result = await getHeaders(config, method);
                    assert.equal(result.get("User-Agent"), `my-app/1 multiversx-sdk/${name}/test`);
                    assert.equal(result.get("X-Api-Key"), "key");
                }
                assert.equal(new AxiosHeaders(headers).get("User-Agent"), "my-app/1");
            }
        });
    }

    it("appends the SDK user agent only once when Axios replays a request", async function () {
        let attempts = 0;
        const provider = new ProxyNetworkProvider("https://example.invalid", {
            clientName: "test",
            headers: { "User-Agent": "app/1" },
            adapter: async (request) => {
                attempts++;
                if (attempts === 1) {
                    return axios.request(request);
                }
                return {
                    config: request,
                    status: 200,
                    statusText: "OK",
                    headers: {},
                    data: { data: request.headers.get("User-Agent") },
                };
            },
            transformResponse: [],
        });
        assert.equal(await provider.doGetGeneric("test"), "app/1 multiversx-sdk/proxy/test");
        assert.equal(attempts, 2);
    });

    it("uses the proxy user agent for requests delegated by the API provider", async function () {
        const provider = new ApiNetworkProvider("https://example.invalid", {
            clientName: "test",
            headers: { common: new AxiosHeaders({ "User-Agent": "app/1", Authorization: "Bearer fixture" }) },
            adapter: async (request) => {
                assert.equal(request.headers.get("User-Agent"), "app/1 multiversx-sdk/proxy/test");
                assert.equal(request.headers.get("Authorization"), "Bearer fixture");
                const status = { erd_current_round: 1, erd_highest_final_nonce: 2, erd_nonce: 3 };
                return {
                    config: request,
                    status: 200,
                    statusText: "OK",
                    headers: {},
                    data: JSON.stringify({ data: { status } }),
                };
            },
        });
        assert.equal((await provider.getNetworkStatus()).blockNonce, 3n);
    });
});
