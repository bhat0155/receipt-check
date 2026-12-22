import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import dotenv from "dotenv";
import receiptRouter from "./routes/receipt.routes";
import { recallRouter } from "./routes/recalls.router";
import productCheckRouter from "./routes/productCheck.router";
import { UNSUPPORTED_FILE_TYPE } from "./middlewares/upload.middleware";

// load the environment variables
dotenv.config();

// initialise the app
const app = express();
const PORT = process.env.PORT || 4000;

// middleware
// allow to read json body
app.use(express.json());

// security headers
app.use(helmet());

// restrict cross-origin access to the configured frontend origin(s)
const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));

// limit requests per IP so the paid OCR/LLM endpoints cannot be abused
app.set("trust proxy", 1);
app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later." }
}));

app.use("/api/receipts", receiptRouter);
app.use("/api/recalls", recallRouter);
app.use("/api/product-check", productCheckRouter);

// health check route
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", message: "The server is running" });
});

// handle upload errors (file too large, unsupported type) with clear client errors
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof multer.MulterError) {
        const tooLarge = err.code === "LIMIT_FILE_SIZE";
        res.status(tooLarge ? 413 : 400).json({
            error: tooLarge ? "File too large. Maximum size is 10 MB." : "Invalid upload"
        });
        return;
    }
    if (err instanceof Error && err.message === UNSUPPORTED_FILE_TYPE) {
        res.status(415).json({ error: "Unsupported file type. Please upload a JPEG, PNG, WEBP or HEIC image." });
        return;
    }
    next(err);
});

// final error handler: never send internal error details to the client
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    // body-parser errors (for example malformed JSON) carry their own 4xx status
    const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number"
        ? err.status
        : 500;
    if (status >= 400 && status < 500) {
        res.status(status).json({ error: "Invalid request" });
        return;
    }
    res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
    console.log(`The app is running on the port ${PORT}, uses CI/CD pipelines for deployment`);
});
