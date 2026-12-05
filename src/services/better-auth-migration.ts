import mongoose from "mongoose"

/**
 * Move credentials from the legacy `users.password` field into Better Auth's
 * `accounts` collection.
 *
 * The migration is idempotent: existing accounts are never overwritten, so a
 * password change performed through Better Auth survives future restarts.
 * User ids stay the same ObjectIds, which keeps wallet ownership intact.
 */
export async function migrateLegacyAuthUsers(): Promise<void> {
    const database = mongoose.connection.db

    if (!database) {
        return
    }

    const users = database.collection("users")
    const accounts = database.collection("accounts")
    const wallets = database.collection("wallets")

    const legacyUsers = users.find({
        password: { $type: "string", $ne: "" },
    })

    let migrated = 0

    for await (const user of legacyUsers) {
        const now = new Date()
        const userId = user._id as mongoose.Types.ObjectId

        const result = await accounts.updateOne(
            {
                userId,
                providerId: "credential",
            },
            {
                $setOnInsert: {
                    accountId: userId.toString(),
                    providerId: "credential",
                    userId,
                    password: user.password,
                    createdAt: user.createdAt ?? now,
                    updatedAt: now,
                },
            },
            { upsert: true }
        )

        if (result.upsertedCount > 0) {
            migrated += 1
        }

        const userDefaults: Record<string, unknown> = {}

        if (typeof user.emailVerified !== "boolean") {
            userDefaults.emailVerified = false
        }

        if (!user.role) {
            userDefaults.role = "user"
        }

        if (!user.status) {
            userDefaults.status = "active"
        }

        if (Object.keys(userDefaults).length > 0) {
            await users.updateOne({ _id: userId }, { $set: userDefaults })
        }

        await wallets.updateOne(
            { ownerId: userId },
            {
                $setOnInsert: {
                    balance: 0,
                    reservedBalance: 0,
                    currency: "INR",
                    status: "active",
                    createdAt: user.createdAt ?? now,
                    updatedAt: now,
                },
            },
            { upsert: true }
        )
    }

    if (migrated > 0) {
        console.log(`Migrated ${migrated} user credential(s) to Better Auth.`)
    }
}
