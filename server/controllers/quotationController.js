import mongoose from "mongoose";
import Quotation from "../models/Quotation.js";

const CUSTOMER_QUOTATION_FIELDS = [
  "fullName",
  "company",
  "phoneNumber",
  "email",
  "serviceRequired",
  "propertyType",
  "projectLocation",
  "estimatedArea",
  "preferredStartDate",
  "projectDescription",
];

export const createQuotation = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation details.",
      });
    }

    const customerDetails = {};

    for (const field of CUSTOMER_QUOTATION_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(req.body, field)) {
        continue;
      }

      const value = req.body[field];

      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid quotation details.",
        });
      }

      const trimmedValue = value.trim();
      customerDetails[field] =
        field === "preferredStartDate" && trimmedValue === ""
          ? undefined
          : trimmedValue;
    }

    const quotation = await Quotation.create({
      ...customerDetails,
      status: "New",
    });

    res.status(201).json({
      success: true,
      message: "Quotation submitted successfully.",
      data: quotation,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      const fields = Object.keys(error.errors || {});
      const message = fields.includes("fullName")
        ? "Please enter your name."
        : fields.includes("phoneNumber")
          ? "Please enter a valid phone number, e.g. +256 700 123456."
          : fields.includes("email")
            ? "Please enter a valid email address, or leave it blank."
            : fields.includes("preferredStartDate")
              ? "Please choose a valid start date."
              : "Some details are too long. Please shorten them and try again.";

      return res.status(400).json({
        success: false,
        message,
      });
    }

    console.error("Create quotation error:", error.name);

    res.status(500).json({
      success: false,
      message: "Unable to submit quotation.",
    });
  }
};

// ======================================================
// FILE: quotationController.js
//
// PROJECT:
// Concrete Finisher Uganda Website
//
// PURPOSE:
// Contains all business logic related to quotation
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
// quotationRoutes.js
//
// AUTHOR:
// Joel Butala
// ======================================================

// ======================================================
// GET ALL QUOTATIONS
//
// Retrieves every quotation stored in MongoDB.
//
// Route:
// GET /api/quotations
// ======================================================

// ======================================================
// GET ALL QUOTATIONS
//
// Retrieves quotations from MongoDB.
//
// Supports:
// • General search
//
// Searchable fields:
// • Full name
// • Company
// • Service required
// • Project location
// • Property type
//
// Route:
// GET /api/quotations
//
// Examples:
// GET /api/quotations?search=epoxy
// GET /api/quotations?search=kampala
// GET /api/quotations?search=UBL
// ======================================================

export const getQuotations = async (req, res) => {

  try {

    // ==================================================
    // GET SEARCH QUERY
    //
    // Reads the optional search value from the URL.
    //
    // Example:
    // /api/quotations?search=epoxy
    // ==================================================

    // Plain text only: special characters are escaped so a
    // search can't run a slow or unexpected pattern.
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        : "";


    // ==================================================
    // CREATE SEARCH FILTER
    //
    // If no search value exists, the filter remains empty.
    //
    // An empty filter {} means:
    // Return all quotations.
    // ==================================================

    const filter =
      search
        ? {

            $or: [

              {
                fullName: {
                  $regex: search,
                  $options: "i",
                },
              },

              {
                company: {
                  $regex: search,
                  $options: "i",
                },
              },

              {
                serviceRequired: {
                  $regex: search,
                  $options: "i",
                },
              },

              {
  projectDescription: {
    $regex: search,
    $options: "i",
  },
},

              {
                projectLocation: {
                  $regex: search,
                  $options: "i",
                },
              },

              {
                propertyType: {
                  $regex: search,
                  $options: "i",
                },
              },

            ],

          }

        : {};


    // ==================================================
    // GET QUOTATIONS
    //
    // If a search exists:
    // Return matching quotations.
    //
    // If no search exists:
    // Return all quotations.
    // ==================================================

    const quotations =
      await Quotation.find(filter)
        .sort({
          createdAt: -1,
        });


    // ==================================================
    // SUCCESS RESPONSE
    // ==================================================

    res.status(200).json({

      success: true,

      message:
        "Quotations retrieved successfully.",

      data:
        quotations,

    });


  } catch (error) {


    // ==================================================
    // SERVER ERROR
    // ==================================================

    console.error(
      "Get quotations error:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Unable to retrieve quotations.",

    });

  }

};

// ======================================================
// UPDATE QUOTATION STATUS
//
// Updates the status of one quotation in MongoDB.
//
// Example:
// New → Contacted
// Contacted → Follow Up
// Follow Up → Approved
//
// Route:
// PATCH /api/quotations/:id
// ======================================================

export const updateQuotationStatus = async (req, res) => {

  try {

    // Get quotation ID from the URL
    const { id } = req.params;


    // Get the new status from the request body
    const { status } = req.body;


    // Find quotation and update its status
    const quotation = await Quotation.findByIdAndUpdate(

      id,

      {
        status: status,
      },

      {
        new: true,
        runValidators: true,
      }

    );


    // If quotation does not exist
    if (!quotation) {

      return res.status(404).json({
        success: false,
        message: "Quotation not found.",
      });

    }


    // Send updated quotation back to frontend
    res.status(200).json({

      success: true,

      message: "Quotation status updated successfully.",

      data: quotation,

    });


  } catch (error) {

    console.error("Update quotation status error:", error);

    res.status(500).json({

      success: false,

      message: "Something went wrong. Please try again.",

    });

  }

};

// ======================================================
// DELETE QUOTATION REQUEST
//
// Route:
// DELETE /api/quotations/:id
//
// Permanently removes one quote request (for example
// test entries). Logged-in administrators only.
// ======================================================

export const deleteQuotation = async (req, res) => {

  try {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID.",
      });
    }

    const quotation = await Quotation.findByIdAndDelete(id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found.",
      });
    }

    console.log(
      `Quotation ${id} (${quotation.fullName}) deleted by ${req.admin?.email || "admin"}`
    );

    res.status(200).json({
      success: true,
      message: "Quotation deleted.",
      data: { _id: id },
    });

  } catch (error) {

    console.error("Delete quotation error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete quotation.",
    });

  }

};
