// ======================================================
// FILE: index.js
//
// PROJECT:
// Concrete Finisher Uganda Website
//
// PURPOSE:
// Starts the Express server and registers all API routes.
//
// RESPONSIBILITIES:
// • Connect to MongoDB
// • Configure middleware
// • Register API routes
// • Serve uploaded project and profile images
// • Start Express server
//
// AUTHOR:
// Joel Butala
// ======================================================


// ======================================================
// IMPORTS
// ======================================================


import "dotenv/config";

import path from "path";

import {
    fileURLToPath
} from "url";

import express from "express";

import cors from "cors";
import helmet from "helmet";
import { limitApi } from "./middleware/rateLimits.js";

import dns from "dns";
import {
    createCorsOptions,
    securityHeaders,
} from "./middleware/securityMiddleware.js";


// ======================================================
// DATABASE
// ======================================================

import connectDB from "./config/db.js";


// ======================================================
// ROUTES
// ======================================================

import quotationRoutes from "./routes/quotationRoutes.js";

import quotationSettingRoutes from "./routes/quotationSettingRoutes.js";

import officialQuotationRoutes from "./routes/officialQuotationRoutes.js";
import paymentReceiptRoutes from "./routes/paymentReceiptRoutes.js";

import projectRoutes from "./routes/projectRoutes.js";

import reportRoutes from "./routes/reportRoutes.js";

import adminRoutes from "./routes/adminRoutes.js";

import companyRoutes from "./routes/companyRoutes.js";

import systemPreferenceRoutes from "./routes/systemPreferenceRoutes.js";

import authRoutes from "./routes/authRoutes.js";




dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
]);

const corsOptions = createCorsOptions();

// ======================================================
// CREATE EXPRESS APP
// ======================================================

const app = express();

app.disable("x-powered-by");

// Behind the hosting provider's proxy, use the visitor's real
// IP address (needed for rate limiting).
app.set("trust proxy", 1);

// Standard security headers. Images and PDFs may be used by
// the website on another domain.
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);


// ======================================================
// FILE PATH SETUP
//
// Needed because this project uses ES modules.
//
// These variables allow Express to locate the
// server/uploads folder correctly.
// ======================================================

const __filename =
    fileURLToPath(
        import.meta.url
    );

const __dirname =
    path.dirname(
        __filename
    );

app.use(securityHeaders);


// ======================================================
// SERVE UPLOADED FILES
//
// Browser URLs:
//
// /uploads/projects/image.jpg
//
// /uploads/profiles/profile-image.jpg
//
// Physical locations:
//
// server/uploads/projects/image.jpg
//
// server/uploads/profiles/profile-image.jpg
// ======================================================

app.use(

    "/uploads",

    express.static(

        path.join(
            __dirname,
            "uploads"
        )

    )

);


// ======================================================
// MIDDLEWARE
// ======================================================

app.use(cors(corsOptions));

app.use(
    express.json({ limit: "1mb" })
);

app.use("/api", limitApi);

// Lets the host (and you) check the API is up.
app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, message: "API is running." });
});


// ======================================================
// API ROUTES
// ======================================================


// ======================================================
// QUOTATION ROUTES
//
// Base URL:
//
// /api/quotations
// ======================================================

app.use(

    "/api/quotations",

    quotationRoutes

);

// ======================================================
// QUOTATION SETTINGS ROUTES
// ======================================================

app.use(
    "/api/quotation-settings",
    quotationSettingRoutes
);

app.use(
    "/api/official-quotations",
    officialQuotationRoutes
);

app.use(
    "/api/payment-receipts",
    paymentReceiptRoutes
);


// ======================================================
// PROJECT ROUTES
//
// Base URL:
//
// /api/projects
// ======================================================

app.use(

    "/api/projects",

    projectRoutes

);


// ======================================================
// REPORT ROUTES
//
// Base URL:
//
// /api/reports
// ======================================================

app.use(

    "/api/reports",

    reportRoutes

);


// ======================================================
// ADMINISTRATOR ROUTES
//
// Base URL:
//
// /api/admin
//
// Available routes:
//
// GET /api/admin/profile
//
// PUT /api/admin/profile
// ======================================================

app.use(

    "/api/admin",

    adminRoutes

);


// ======================================================
// COMPANY ROUTES
//
// Base URL:
//
// /api/company
//
// Available routes:
//
// GET /api/company/profile
//
// PUT /api/company/profile
// ======================================================

app.use(
    "/api/company",
    companyRoutes
);

// ======================================================
// SYSTEM PREFERENCE ROUTES
//
// Base URL:
//
// /api/preferences
//
// Available routes:
//
// GET /api/preferences
// PUT /api/preferences
// ======================================================

app.use(
    "/api/preferences",
    systemPreferenceRoutes
);

// ======================================================
// AUTHENTICATION ROUTES
//
// Base URL:
//
// /api/auth
//
// Available routes:
//
// POST /api/auth/login
// PUT /api/auth/change-password
// ======================================================

app.use(
    "/api/auth",
    authRoutes
);




// ======================================================
// ROOT ROUTE
// ======================================================

app.get(

    "/",

    (req, res) => {

        res.send(
            "Concrete Finisher Backend is running."
        );

    }

);


// ======================================================
// UNKNOWN API ROUTES + FINAL ERROR HANDLER
//
// Unknown routes and unexpected errors return JSON
// instead of Express's HTML pages, without leaking
// technical details.
// ======================================================

app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: "API route not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
    if (error.type === "entity.too.large") {
        return res.status(413).json({ success: false, message: "Request is too large." });
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid request body." });
    }

    console.error("Unhandled API error:", error.name || "Error", error.message);

    res.status(error.status || 500).json({
        success: false,
        message: "Something went wrong. Please try again.",
    });
});

// ======================================================
// START SERVER ONLY AFTER DATABASE IS READY
// ======================================================

const startServer = async () => {
    try {
        await connectDB();

        const PORT = globalThis.process.env.PORT || 5000;
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error(
            "Server startup aborted because MongoDB is unavailable:",
            error.name || "UnknownError"
        );
        globalThis.process.exitCode = 1;
    }
};

startServer();