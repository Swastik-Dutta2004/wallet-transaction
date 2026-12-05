import bcrypt from "bcrypt"
import { MongoClient } from "mongodb"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { bearer } from "better-auth/plugins"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { dash } from "@better-auth/infra"
import walletModel from "../models/wallet.models"

// Better Auth owns its own MongoClient because the adapter needs a database
// handle, while the rest of the API keeps using Mongoose. Both point at the
// same cluster, so Better Auth can read and write the existing `users`
// collection without a data migration step.
const mongoURL =
    process.env.MONGO_URL ?? "mongodb://127.0.0.1:27017/wallet"

const mongoClient = new MongoClient(mongoURL)
const database = mongoClient.db()

// Better Auth derives OAuth callback URLs from its base URL. In production the
// frontend proxies `/api/auth/*` to this API, so the public URL is the frontend
// origin. `FRONTEND_ORIGIN` is already required by the deployment, which keeps
// the number of mandatory environment variables unchanged.
const baseURL =
    process.env.BETTER_AUTH_URL ??
    process.env.FRONTEND_ORIGIN ??
    "http://localhost:3001"

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET
const githubClientId = process.env.GITHUB_CLIENT_ID
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET

type Auth = ReturnType<typeof createAuth>

let auth: Auth | null = null

function createAuth() {
    return betterAuth({
        appName: "Wallet",
        baseURL,
        secret: process.env.BETTER_AUTH_SECRET ?? process.env.JWT_SECRET,
        trustedOrigins: [
            baseURL,
            ...(process.env.FRONTEND_ORIGIN
                ? [process.env.FRONTEND_ORIGIN]
                : []),
        ],
        database: mongodbAdapter(database, { client: mongoClient }),

        // Reuse the collections that the existing application already owns.
        // The MongoDB adapter maps Better Auth's string ids to ObjectIds, so
        // wallet `ownerId` references stay valid for migrated users.
        user: {
            modelName: "users",
            additionalFields: {
                role: {
                    type: "string",
                    required: false,
                    defaultValue: "user",
                    input: false,
                },
                status: {
                    type: "string",
                    required: false,
                    defaultValue: "active",
                    input: false,
                },
            },
        },
        account: {
            modelName: "accounts",
            accountLinking: {
                enabled: true,
                // Google/GitHub are trusted providers. Existing migrated users may
                // not have emailVerified=true, so don't block linking on that flag.
                requireLocalEmailVerified: false,
                // Copy provider profile (name/image) when a Google/GitHub account
                // is linked to an existing user.
                updateUserInfoOnLink: true,
                trustedProviders: ["google", "github"],
            },
        },
        session: {
            modelName: "sessions",
        },
        verification: {
            modelName: "verifications",
        },

        emailAndPassword: {
            enabled: true,
            minPasswordLength: 8,
            maxPasswordLength: 128,
            // Existing accounts were hashed with bcrypt. Keeping the same
            // algorithm means migrated users can sign in without resetting
            // their password.
            password: {
                hash: (password) => bcrypt.hash(password, 10),
                verify: ({ hash, password }) => bcrypt.compare(password, hash),
            },
        },

        socialProviders: {
            ...(googleClientId && googleClientSecret
                ? {
                      google: {
                          clientId: googleClientId,
                          clientSecret: googleClientSecret,
                      },
                  }
                : {}),
            ...(githubClientId && githubClientSecret
                ? {
                      github: {
                          clientId: githubClientId,
                          clientSecret: githubClientSecret,
                      },
                  }
                : {}),
        },

        plugins: [bearer(), dash()],

        databaseHooks: {
            user: {
                create: {
                    after: async (user) => {
                        // Every account needs a wallet. `upsert` keeps the hook
                        // safe if a wallet was created by a previous flow.
                        await walletModel.updateOne(
                            { ownerId: user.id },
                            {
                                $setOnInsert: {
                                    balance: 0,
                                    reservedBalance: 0,
                                    currency: "INR",
                                    status: "active",
                                },
                            },
                            { upsert: true }
                        )
                    },
                },
            },
            session: {
                create: {
                    before: async (session, context) => {
                        // Read through Better Auth's adapter instead of
                        // Mongoose. Sign-up creates the user and session in one
                        // MongoDB transaction, and a separate Mongoose
                        // connection would not see the uncommitted user.
                        const user = (await context?.context.internalAdapter
                            .findUserById(session.userId)) as
                            | { status?: string }
                            | null
                            | undefined

                        if (!user) {
                            throw new APIError("UNAUTHORIZED", {
                                message: "User account no longer exists.",
                            })
                        }

                        if (user.status !== "active") {
                            throw new APIError("FORBIDDEN", {
                                message: "User account is not active.",
                            })
                        }
                    },
                },
            },
        },
    })
}

/**
 * Lazily create the Better Auth instance. Tests import the Express app without
 * a MongoDB connection, so the adapter (which starts building indexes) must
 * only be constructed when an auth request actually arrives.
 */
export function getAuth(): Auth {
    auth ??= createAuth()
    return auth
}
