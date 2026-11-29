// ======================================================
// ONE-OFF: remove test data before handover
//
// Keeps:   the official quotation for Godwin Tibajuka/Tbajuka
//          (created in the dashboard) and any payment receipt
//          linked to it.
// Deletes: every other official quotation, every quote request
//          from the public website, and every other payment receipt.
// Never touches: admin accounts, projects, company details,
//          quotation settings or system preferences.
//
// Run from the server folder, with MONGO_URI in server/.env:
//
//   node scripts/cleanupTestData.js            -> list only, changes nothing
//   node scripts/cleanupTestData.js --confirm  -> delete what the list marked DELETE
// ======================================================

import "dotenv/config";
import mongoose from "mongoose";
import Quotation from "../models/Quotation.js";
import OfficialQuotation from "../models/OfficialQuotation.js";
import PaymentReceipt from "../models/PaymentReceipt.js";

const KEEP_NAME = /godwin\s+t[ia]?bajuka/i;
const confirm = process.argv.includes("--confirm");

const when = (date) =>
    date
        ? new Date(date).toLocaleString("en-GB", { timeZone: "Africa/Kampala", dateStyle: "medium", timeStyle: "short" })
        : "no date";

if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Put it in server/.env (see .env.example) and run this from the server folder.");
    process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const official = await OfficialQuotation.find({}, "quotationNumber customer.fullName createdAt grandTotal subtotal").sort({ createdAt: 1 }).lean();
const keepOfficial = official.filter((q) => KEEP_NAME.test(q.customer?.fullName ?? ""));

if (keepOfficial.length !== 1) {
    console.error(`Expected exactly 1 official quotation for Godwin Tibajuka, found ${keepOfficial.length}. Nothing deleted.`);
    official.forEach((q) => console.error(`  ${q.quotationNumber}  ${q.customer?.fullName}  ${when(q.createdAt)}`));
    await mongoose.disconnect();
    process.exit(1);
}
const keepId = String(keepOfficial[0]._id);

const requests = await Quotation.find({}, "fullName phoneNumber serviceRequired createdAt").sort({ createdAt: 1 }).lean();
const receipts = await PaymentReceipt.find({}, "receiptNumber relatedQuotation quotationNumber amountReceived createdAt").sort({ createdAt: 1 }).lean();

const keepNumber = keepOfficial[0].quotationNumber || null;
const isKeptReceipt = (r) => String(r.relatedQuotation ?? "") === keepId || (keepNumber && r.quotationNumber === keepNumber);
const deleteOfficial = official.filter((q) => String(q._id) !== keepId);
const deleteReceipts = receipts.filter((r) => !isKeptReceipt(r));

console.log(`\nOFFICIAL QUOTATIONS (dashboard): ${official.length}`);
official.forEach((q) =>
    console.log(`  ${String(q._id) === keepId ? "KEEP  " : "DELETE"}  ${q.quotationNumber || "-"}  ${q.customer?.fullName}  ${when(q.createdAt)}`)
);
console.log(`\nQUOTE REQUESTS (public website): ${requests.length}`);
requests.forEach((q) => console.log(`  DELETE  ${q.fullName}  ${q.phoneNumber}  ${q.serviceRequired || "-"}  ${when(q.createdAt)}`));
console.log(`\nPAYMENT RECEIPTS: ${receipts.length}`);
receipts.forEach((r) =>
    console.log(`  ${isKeptReceipt(r) ? "KEEP  " : "DELETE"}  ${r.receiptNumber || "-"}  ${r.quotationNumber || "-"}  UGX ${r.amountReceived}  ${when(r.createdAt)}`)
);
console.log(`\nWould delete: ${deleteOfficial.length} official quotations, ${requests.length} quote requests, ${deleteReceipts.length} receipts.`);

if (!confirm) {
    console.log("\nNothing was deleted. Check the list, then run again with --confirm.\n");
    await mongoose.disconnect();
    process.exit(0);
}

const r1 = await OfficialQuotation.deleteMany({ _id: { $in: deleteOfficial.map((q) => q._id) } });
const r2 = await Quotation.deleteMany({ _id: { $in: requests.map((q) => q._id) } });
const r3 = await PaymentReceipt.deleteMany({ _id: { $in: deleteReceipts.map((r) => r._id) } });
console.log(`\nDeleted: ${r1.deletedCount} official quotations, ${r2.deletedCount} quote requests, ${r3.deletedCount} receipts.`);
console.log(`Kept: ${keepOfficial[0].quotationNumber} for ${keepOfficial[0].customer.fullName}.\n`);
await mongoose.disconnect();
