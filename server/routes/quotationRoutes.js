// ======================================================
// FILE: quotationRoutes.js
//
// PROJECT:
// Concrete Finisher Uganda Website
//
// PURPOSE:
// Defines all API routes related to quotation
// management.
//
// RESPONSIBILITIES:
// • Create quotation
// • Get all quotations
// • Get one quotation
// • Update quotation
// • Delete quotation
//
// USED BY:
// index.js
//
// CONTROLLERS:
// quotationController.js
//
// AUTHOR:
// Joel Butala
// ======================================================

import express from "express";
import { limitQuoteRequests } from "../middleware/rateLimits.js";

import {
  createQuotation,
  getQuotations,
  updateQuotationStatus,
  deleteQuotation,
} from "../controllers/quotationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================================
// CREATE QUOTATION
// Route:
// POST /api/quotations
// ======================================================

router.post("/", limitQuoteRequests, createQuotation);

// ======================================================
// GET ALL QUOTATIONS
// Route:
// GET /api/quotations
// ======================================================

router.get("/", protect, getQuotations);

// ======================================================
// UPDATE QUOTATION STATUS
//
// Route:
// PATCH /api/quotations/:id
//
// Example:
// PATCH /api/quotations/6a6894b3fe0592445d6f013f
// ======================================================

router.patch("/:id", protect, updateQuotationStatus);

// ======================================================
// DELETE QUOTATION REQUEST
//
// Route:
// DELETE /api/quotations/:id
// ======================================================

router.delete("/:id", protect, deleteQuotation);



export default router;