import mongoose, { Document, Schema } from "mongoose"

export interface IUser extends Document {
    name: string;
    email: string;
    // Better Auth stores credentials in the `accounts` collection. The legacy
    // field stays optional so existing documents keep loading and can be
    // migrated once on startup.
    password?: string;
    emailVerified?: boolean;
    image?: string | null;
    role: "user" | "admin" | "merchant";
    status: "active" | "blocked" | "suspended";
    createdAt: Date;
    updatedAt: Date
}

const userSchema = new Schema < IUser > ({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: false,
    },

    emailVerified: {
        type: Boolean,
        default: false,
    },

    image: {
        type: String,
        default: null,
    },

    role: {
        type: String,
        enum: ["user", "admin", "merchant"],
        default: "user"
    },

    status: {
        type: String,
        enum: ["active", "blocked", "suspended"],
        default: "active"
    },

},
{
    timestamps: true,
},
)

const userModel = mongoose.model < IUser > ("User", userSchema);

export default userModel