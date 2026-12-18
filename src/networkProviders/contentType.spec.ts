import { AxiosHeaders } from "axios";
import { assert } from "chai";
import { ApiNetworkProvider } from "./apiNetworkProvider";
import { NetworkProviderConfig } from "./networkProviderConfig";
import { ProxyNetworkProvider } from "./proxyNetworkProvider";

describe("network provider Content-Type", function () {
    for (const Provider of [ApiNetworkProvider, ProxyNetworkProvider]) {
        it(`defaults POST to JSON and respects Axios header precedence in ${Provider.name}`, async function () {
            const common = new AxiosHeaders({ "content-type": "text/plain" });
            const post = new AxiosHeaders({ "Content-Type": "application/vnd.test+json" });
            const cases: [NetworkProviderConfig["headers"], string | undefined, string | undefined][] = [
                [undefined, undefined, "application/json"],
                [{ common }, "text/plain", "text/plain"],
                [{ common, post }, "text/plain", "application/vnd.test+json"],
                [{ common, post, "CONTENT-TYPE": "text/csv" }, "text/csv", "text/csv"],
                [{ post: new AxiosHeaders({ "content-type": false }) }, undefined, undefined],
                [{ post: new AxiosHeaders({ "content-type": null }) }, undefined, undefined],
            ];
            for (const [headers, expectedGet, expectedPost] of cases) {
                const provider = new Provider("https://example.invalid", {
                    clientName: "test",
                    headers,
                    adapter: async (request) => {
                        const expected = request.method === "post" ? expectedPost : expectedGet;
                        const sent = new AxiosHeaders(request.headers.toJSON());
                        assert.strictEqual(sent.get("Content-Type"), expected);
                        return { config: request, status: 200, statusText: "OK", headers: {}, data: '{"data":{}}' };
                    },
                });
                await provider.doGetGeneric("test");
                // A string body checks the SDK default independently of Axios's automatic JSON for objects.
                await provider.doPostGeneric("test", "example");
            }
        });
    }
});
