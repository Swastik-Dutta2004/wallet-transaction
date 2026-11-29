import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";

process.env.FRONTEND_ORIGIN = "https://frontend.example";
process.env.RAZORPAY_KEY_ID = "test_key";
process.env.RAZORPAY_KEY_SECRET = "test_secret";

const allowedOrigin = process.env.FRONTEND_ORIGIN;
const app = require("../app").default;

function varyIncludesOrigin(value: string | null): boolean {
    return (value ?? "")
        .split(",")
        .some((entry) => entry.trim().toLowerCase() === "origin");
}

async function withServer<T>(run: (port: number) => Promise<T>): Promise<T> {
    const server = app.listen(0);
    await once(server, "listening");

    const address = server.address() as AddressInfo;

    try {
        return await run(address.port);
    } finally {
        server.close();
        await once(server, "close");
    }
}

async function request(port: number, headers: Record<string, string>, init: RequestInit = {}) {
    const response = await fetch(`http://127.0.0.1:${port}/__cors_probe`, {
        ...init,
        headers
    });
    await response.arrayBuffer();
    return response;
}

async function runTests(): Promise<void> {
    await withServer(async (port) => {
        // 1. Allowed origin keeps the exact-origin allowlist and CORS headers.
        {
            const response = await request(port, { Origin: allowedOrigin! });

            assert.equal(response.headers.get("access-control-allow-origin"), allowedOrigin);
            assert.equal(varyIncludesOrigin(response.headers.get("vary")), true);
            assert.equal(
                response.headers.get("access-control-allow-methods"),
                "GET, POST, OPTIONS"
            );
            assert.equal(
                response.headers.get("access-control-allow-headers"),
                "Content-Type, Authorization, Idempotency-Key"
            );
            assert.equal(response.headers.get("access-control-allow-credentials"), null);
        }

        // 2. Disallowed origins still get Vary: Origin but no ACAO header.
        {
            const response = await request(port, { Origin: "https://evil.example" });

            assert.equal(response.headers.get("access-control-allow-origin"), null);
            assert.equal(varyIncludesOrigin(response.headers.get("vary")), true);
        }

        // 3. Requests without an Origin still get Vary: Origin.
        {
            const response = await request(port, {});

            assert.equal(response.headers.get("access-control-allow-origin"), null);
            assert.equal(varyIncludesOrigin(response.headers.get("vary")), true);
        }

        // 4. Preflight behavior is unchanged.
        {
            const response = await request(
                port,
                {
                    Origin: allowedOrigin!,
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "authorization, content-type"
                },
                { method: "OPTIONS" }
            );

            assert.equal(response.status, 204);
            assert.equal(response.headers.get("access-control-allow-origin"), allowedOrigin);
            assert.equal(varyIncludesOrigin(response.headers.get("vary")), true);
            assert.equal(
                response.headers.get("access-control-allow-methods"),
                "GET, POST, OPTIONS"
            );
        }

        console.log("cors-vary tests: 4 passed");
    });
}

runTests().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
