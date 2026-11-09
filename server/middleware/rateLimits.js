import { rateLimit } from "express-rate-limit";

// ======================================================
// RATE LIMITS (per IP address)
//
// Slows down password guessing and stops anyone flooding
// the public quote form. Responses use the API's usual
// JSON shape so the website can show the message.
// ======================================================

const limiter = (windowMinutes, limit, message) =>
    rateLimit({
        windowMs: windowMinutes * 60_000,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { success: false, message },
    });

export const limitLogin = limiter(
    15,
    10,
    "Too many login attempts. Please wait 15 minutes and try again."
);

export const limitPasswordChange = limiter(
    15,
    10,
    "Too many password attempts. Please wait 15 minutes and try again."
);

export const limitQuoteRequests = limiter(
    10,
    5,
    "You've sent several requests already. Please wait a few minutes, or call us."
);

// General ceiling for the whole API.
export const limitApi = limiter(
    15,
    600,
    "Too many requests. Please wait a few minutes and try again."
);
