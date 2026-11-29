import assert from "node:assert/strict";

// Patch dependencies before loading the controller so no database, hash, or
// JWT configuration from the host environment is needed.
const userModel = require("../models/user.models").default;
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const originalCompare = bcrypt.compare;

let findOneImpl: (email: string) => Promise<any> = async () => null;
let compareImpl: (password: string, hash: string) => Promise<boolean> =
    async () => false;

userModel.findOne = async (filter: { email: string }) =>
    await findOneImpl(filter.email);

bcrypt.compare = async (password: string, hash: string) =>
    await compareImpl(password, hash);

const secret = "auth-login-test-secret";
process.env.JWT_SECRET = secret;

const { loginUser } = require("../controllers/auth.controllers");

const USER_ID = "507f1f77bcf86cd799439011";
const GENERIC_MESSAGE = "Invalid email or password.";

function fakeUser(status: "active" | "blocked" | "suspended" = "active") {
    return {
        _id: USER_ID,
        name: "Aarav Sharma",
        email: "aarav@example.com",
        password: "hashed-password",
        role: "user",
        status
    };
}

function makeReq(body: Record<string, unknown> = {}): any {
    return { body, headers: {} };
}

function makeRes() {
    const result: { statusCode?: number; body?: any } = {};
    const res: any = {
        status(code: number) {
            result.statusCode = code;
            return res;
        },
        json(body: any) {
            result.body = body;
            return res;
        }
    };

    return { res, result };
}

async function run(): Promise<void> {
    try {
        // 1. Unknown email returns the same generic message as a wrong password.
        {
            findOneImpl = async () => null;
            compareImpl = async () => {
                throw new Error("bcrypt.compare should not run for unknown emails.");
            };

            const response = makeRes();
            await loginUser(
                makeReq({ email: "missing@example.com", password: "wrong" }),
                response.res
            );

            assert.equal(response.result.statusCode, 401);
            assert.equal(response.result.body.message, GENERIC_MESSAGE);
        }

        // 2. Wrong password keeps HTTP 401 and uses the generic message.
        {
            findOneImpl = async () => fakeUser();
            let compareCalls = 0;
            compareImpl = async () => {
                compareCalls += 1;
                return false;
            };

            const response = makeRes();
            await loginUser(
                makeReq({ email: "aarav@example.com", password: "wrong" }),
                response.res
            );

            assert.equal(response.result.statusCode, 401);
            assert.equal(response.result.body.message, GENERIC_MESSAGE);
            assert.equal(compareCalls, 1);
        }

        // 3. Existing inactive-account behavior is unchanged.
        {
            findOneImpl = async () => fakeUser("suspended");
            compareImpl = async () => true;

            const response = makeRes();
            await loginUser(
                makeReq({ email: "aarav@example.com", password: "correct" }),
                response.res
            );

            assert.equal(response.result.statusCode, 403);
            assert.equal(response.result.body.message, "User account is not active");
        }

        // 4. Successful login response remains unchanged.
        {
            findOneImpl = async () => fakeUser();
            compareImpl = async () => true;

            const response = makeRes();
            await loginUser(
                makeReq({ email: "aarav@example.com", password: "correct" }),
                response.res
            );

            assert.equal(response.result.statusCode, 200);
            assert.equal(response.result.body.message, "Login successful");
            assert.equal(typeof response.result.body.token, "string");

            const decoded = jwt.verify(response.result.body.token, secret) as {
                userId: string;
            };
            assert.equal(decoded.userId, USER_ID);
            assert.deepEqual(response.result.body.userModel, {
                id: USER_ID,
                name: "Aarav Sharma",
                email: "aarav@example.com",
                role: "user"
            });
        }

        console.log("auth-login tests: 4 passed");
    } finally {
        bcrypt.compare = originalCompare;
    }
}

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
