import express, { NextFunction, Request, Response } from "express"
import { toNodeHandler } from "better-auth/node"
import { getAuth } from "./config/auth"
import walletRouter from "./routes/wallet.routes"
import paymentRouter from "./routes/payment.routes"

const app = express()

// Do not advertise the framework in response headers.
app.disable("x-powered-by")

// Allow only the configured frontend origin. There is no credential-based auth
// in API calls (the frontend sends a Bearer token), so no
// Access-Control-Allow-Credentials header is needed.
const allowedFrontendOrigin = process.env.FRONTEND_ORIGIN;

app.use((req, res, next) => {
    const existingVary = res.getHeader("Vary");
    const varyValues: string[] =
        existingVary === undefined
            ? []
            : Array.isArray(existingVary)
                ? existingVary.map(String)
                : [String(existingVary)];

    if (!varyValues.some((value) => value.trim().toLowerCase() === "origin")) {
        varyValues.push("Origin");
        res.setHeader("Vary", varyValues.join(", "));
    }

    const origin = req.headers.origin;

    if (!allowedFrontendOrigin || !origin || origin !== allowedFrontendOrigin) {
        next();
        return;
    }

    res.setHeader("Access-Control-Allow-Origin", allowedFrontendOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, Idempotency-Key"
    );
    res.setHeader("Access-Control-Expose-Headers", "set-auth-token");

    if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
    }

    next();
});

// Better Auth reads the raw request stream, so it must be mounted before the
// JSON body parser. The handler is created lazily to keep tests and tooling
// that import the app from opening a MongoDB connection.
let authHandler: ReturnType<typeof toNodeHandler> | null = null

app.all("/api/auth/*splat", (req, res) => {
    authHandler ??= toNodeHandler(getAuth())
    return authHandler(req, res)
})

// Keep the raw body around for webhook HMAC verification. Razorpay signs the
// exact bytes it sent, so the parsed JSON must not be used in its place.
app.use(
    express.json({
        verify: (req, res, buf) => {
            (req as any).rawBody = buf;
        }
    })
);

app.use("/api/wallet", walletRouter)

app.use("/api/payment", paymentRouter)

app.get("/health", (_req, res) =>
    res.status(200).json({ ok: true })
);

// Unknown routes return JSON instead of Express's default HTML 404 page.
app.use((req: Request, res: Response) => {
    res.status(404).json({
        message: "Route not found."
    })
})

// Centralised error handler. It must stay last and keep all four arguments
// so Express recognises it as an error handler.
app.use((error: unknown, req: Request, res: Response, _next: NextFunction) => {

    // body-parser tags its own failures with a `type` field. Using it is
    // more reliable than a bare `instanceof SyntaxError`, which would also
    // catch unrelated programming errors and mislabel them as a 400.
    const bodyParserError = error as
        | { type?: string; status?: number }
        | null
        | undefined

    if (bodyParserError?.type === "entity.parse.failed") {
        res.status(400).json({
            message: "Invalid JSON body."
        })
        return
    }

    // Payloads above the configured json body limit.
    if (bodyParserError?.type === "entity.too.large") {
        res.status(413).json({
            message: "Request body is too large."
        })
        return
    }

    // Older/other body-parser versions surface malformed JSON as a
    // SyntaxError carrying the raw `body` property. Keep this as a fallback.
    if (
        error instanceof SyntaxError &&
        bodyParserError?.status === 400 &&
        "body" in error
    ) {
        res.status(400).json({
            message: "Invalid JSON body."
        })
        return
    }

    console.error("Unhandled error:", error)

    res.status(500).json({
        message: "Internal server error."
    })
})

export default app
