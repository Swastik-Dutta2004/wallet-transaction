import { Request, Response, NextFunction } from "express"
import { fromNodeHeaders } from "better-auth/node"
import { getAuth } from "../config/auth"
import userModel from "../models/user.models"

export interface AuthUser {
    userId: string
    role?: "user" | "admin" | "merchant"
    status?: "active" | "blocked" | "suspended"
}

export interface AuthRequest extends Request { user?: AuthUser; }

export const authenticateUser = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader) {
            res.status(401).json({
                message: "Authorization token is required"
            })
            return
        }

        // Better Auth accepts either its session cookie or a signed Bearer
        // token. The API is called cross-origin, so the frontend sends the
        // Bearer token while browser navigation uses the cookie.
        const session = await getAuth().api.getSession({
            headers: fromNodeHeaders(req.headers),
        })

        if (!session) {
            res.status(401).json({
                message: "Invalid or expired token"
            })
            return
        }

        const user = await userModel
            .findById(session.user.id)
            .select("role status")
            .lean()

        if (!user) {
            res.status(401).json({
                message: "Invalid or expired token"
            })
            return
        }

        if (user.status !== "active") {
            res.status(403).json({
                message: "User account is not active"
            })
            return
        }

        req.user = {
            userId: session.user.id,
            role: user.role,
            status: user.status,
        }

        next()
    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}
