import mongoose from "mongoose";

// ======================================================
// QUOTATION REQUEST (from the public website)
//
// Only the client's name and phone number are required,
// so a client who only gives a phone number can still ask
// for a quote. Everything else is optional.
// ======================================================

const optionalText = (maxlength) => ({
  type: String,
  trim: true,
  default: "",
  maxlength,
});

const quotationSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  company: optionalText(120),
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
    maxlength: 30,
    // Digits, spaces, +, -, ( ) only, with at least 9 digits.
    match: /^(?=(?:\D*\d){9,15}\D*$)[0-9+\-()\s]+$/,
  },
  email: {
    ...optionalText(160),
    match: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  serviceRequired: optionalText(80),
  propertyType: optionalText(40),
  projectLocation: optionalText(160),
  estimatedArea: optionalText(40),
  preferredStartDate: {
    type: Date,
  },
  projectDescription: optionalText(2000),
  status: {
    type: String,
    enum: ["New", "Contacted", "Follow Up", "Approved", "Rejected"],
    default: "New",
  },
}, {
  timestamps: true,
});

const Quotation = mongoose.model("Quotation", quotationSchema);

export default Quotation;
