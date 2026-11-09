// ======================================================
// FILE: quotationPdfGenerator.js
//
// PROJECT:
// Concrete Finisher Uganda Website
//
// PURPOSE:
// Generates professional official quotation PDFs.
//
// IMPORTANT:
// The quotation data comes from MongoDB.
// The quotation's companySnapshot and settingsSnapshot
// are used so historical quotations remain accurate.
// ======================================================

import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { amountInWords } from "./amountInWords.js";


// ======================================================
// FORMAT CURRENCY
// ======================================================

const formatCurrency = (amount, currencyDisplay = "UGX") => {

    const numericAmount =
        Number(amount || 0);

    return new Intl.NumberFormat(
        "en-UG",
        {
            maximumFractionDigits: 0,
        }
    ).format(numericAmount) + ` ${currencyDisplay}`;

};


// ======================================================
// FORMAT DATE
// ======================================================

const formatDate = (
    date,
    dateFormat = "DD/MM/YYYY"
) => {

    if (!date) {
        return "";
    }

    const parsedDate =
        new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    const day =
        String(
            parsedDate.getDate()
        ).padStart(2, "0");

    const month =
        String(
            parsedDate.getMonth() + 1
        ).padStart(2, "0");

    const year =
        parsedDate.getFullYear();

    if (dateFormat === "MM/DD/YYYY") {
        return `${month}/${day}/${year}`;
    }

    if (dateFormat === "YYYY-MM-DD") {
        return `${year}-${month}-${day}`;
    }

    return `${day}/${month}/${year}`;

};


// ======================================================
// LOAD LOGO
//
// The Company model stores the logo path.
//
// Supported:
// • Local uploaded logo:
//   /uploads/company/example.png
//
// • Remote logo:
//   https://example.com/logo.png
//
// If the logo cannot be loaded, PDF generation
// continues without the logo.
// ======================================================

// Bundled copy of the company logo. Used when the saved logo
// can't be loaded (e.g. an old /uploads path from before
// Cloudinary, which doesn't exist on the live server).
const BUNDLED_LOGO_PATH = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    "assets",
    "logo.png"
);

const loadBundledLogo = () => {
    try {
        return fs.readFileSync(BUNDLED_LOGO_PATH);
    } catch {
        return null;
    }
};

export const loadLogo = async (logo) => {
    const loaded = await loadSavedLogo(logo);
    return loaded || loadBundledLogo();
};

const loadSavedLogo = async (logo) => {

    // --------------------------------------------------
    // NO LOGO
    // --------------------------------------------------

    if (!logo) {
        return null;
    }


    try {

        // ----------------------------------------------
        // REMOTE IMAGE
        // ----------------------------------------------

        if (
            typeof logo === "string" &&
            /^https?:\/\//i.test(logo)
        ) {

            const response =
                await fetch(logo);


            if (!response.ok) {

                return null;

            }


            const arrayBuffer =
                await response.arrayBuffer();


            return Buffer.from(
                arrayBuffer
            );

        }


        // ----------------------------------------------
        // LOCAL UPLOADED IMAGE
        // ----------------------------------------------

        if (
            typeof logo === "string" &&
            logo.startsWith("/uploads/")
        ) {

            const relativePath =
                logo.replace(
                    /^[/\\]+/,
                    ""
                );


            const absolutePath =
                path.join(
                    process.cwd(),
                    relativePath
                );


            if (
                !fs.existsSync(
                    absolutePath
                )
            ) {

                console.warn(
                    "Quotation logo file not found:",
                    absolutePath
                );

                return null;

            }


            return fs.readFileSync(
                absolutePath
            );

        }

    } catch (error) {

        console.warn(
            "Unable to load quotation logo:",
            error.message
        );

    }


    return null;

};


// ======================================================
// GENERATE QUOTATION PDF
// ======================================================

const generateQuotationPdf = async (
    quotation
) => {

    const company =
        quotation.companySnapshot || {};

    const settings =
        quotation.settingsSnapshot || {};

    const logo =
        await loadLogo(
            company.logo
        );

    return new Promise(
        (resolve, reject) => {

            try {

                // ==========================================
                // SNAPSHOTS
                // ==========================================


                const currency =
                    settings.currencyDisplay ||
                    "UGX";

                const dateFormat =
                    settings.dateFormat ||
                    "DD/MM/YYYY";


                // ==========================================
                // PDF DOCUMENT
                // ==========================================

                const doc =
                    new PDFDocument({

                        size: "A4",

                        margins: {
                            top: 45,
                            bottom: 45,
                            left: 45,
                            right: 45,
                        },

                        info: {

                            Title:
                                `Quotation ${quotation.quotationNumber}`,

                            Author:
                                company.companyName ||
                                "Concrete Finisher Uganda",

                            Subject:
                                "Official Quotation",

                        },

                    });


                const chunks = [];


                doc.on(
                    "data",
                    (chunk) => {
                        chunks.push(chunk);
                    }
                );


                doc.on(
                    "end",
                    () => {

                        resolve(
                            Buffer.concat(
                                chunks
                            )
                        );

                    }
                );


                doc.on(
                    "error",
                    reject
                );


                // ==========================================
                // COLORS
                // ==========================================

                const brown =
                    "#5B3716";

                const orange =
                    "#8A5A2E";

                const dark =
                    "#1F2D3D";

                const muted =
                    "#667085";

                const light =
                    "#F7F3EF";

                const border =
                    "#E5E0DA";


                // ==========================================
                // PAGE WIDTH
                // ==========================================

                const pageWidth =
                    doc.page.width -
                    doc.page.margins.left -
                    doc.page.margins.right;


                // ==========================================
                // HEADER
                // ==========================================


                // ==========================================
                // HEADER: company details (left), logo
                // (centre), quotation number (right)
                // ==========================================
                const headerY = 45;
                const headerColumnWidth = 175;
                const rightX = 45 + pageWidth - headerColumnWidth;

                doc
                    .fillColor(dark)
                    .fontSize(15)
                    .font("Helvetica-Bold")
                    .text(
                        company.companyName ||
                        "Concrete Finisher Uganda",
                        45,
                        headerY,
                        { width: headerColumnWidth }
                    );

                let companyLineY = doc.y + 4;

                doc
                    .fillColor(muted)
                    .fontSize(9)
                    .font("Helvetica");

                [
                    company.physicalAddress,
                    company.phoneNumber,
                    company.email,
                    company.website,
                    quotation.vatEnabled && company.tinNumber
                        ? `TIN: ${company.tinNumber}`
                        : "",
                ]
                    .filter(Boolean)
                    .forEach((line) => {
                        doc.text(line, 45, companyLineY, {
                            width: headerColumnWidth,
                        });
                        companyLineY = doc.y + 2;
                    });

                if (logo) {
                    try {
                        const logoWidth = 130;
                        doc.image(
                            logo,
                            45 + (pageWidth - logoWidth) / 2,
                            headerY + 4,
                            {
                                fit: [logoWidth, 70],
                                align: "center",
                                valign: "center",
                            }
                        );
                    } catch (error) {
                        console.warn(
                            "Unable to render quotation logo:",
                            error.message
                        );
                    }
                }

                doc
                    .fillColor(orange)
                    .fontSize(22)
                    .font("Helvetica-Bold")
                    .text(
                        "QUOTATION",
                        rightX,
                        headerY,
                        {
                            width: headerColumnWidth,
                            align: "right",
                        }
                    );

                doc
                    .fillColor(dark)
                    .fontSize(10)
                    .font("Helvetica-Bold")
                    .text(
                        quotation.quotationNumber,
                        rightX,
                        headerY + 32,
                        {
                            width: headerColumnWidth,
                            align: "right",
                        }
                    );

                doc
                    .font("Helvetica")
                    .fillColor(muted)
                    .fontSize(9)
                    .text(
                        `Date: ${formatDate(
                            quotation.quotationDate,
                            dateFormat
                        )}`,
                        rightX,
                        headerY + 48,
                        {
                            width: headerColumnWidth,
                            align: "right",
                        }
                    );

                doc.text(
                    `Valid Until: ${formatDate(
                        quotation.validUntil,
                        dateFormat
                    )}`,
                    rightX,
                    headerY + 62,
                    {
                        width: headerColumnWidth,
                        align: "right",
                    }
                );

                doc
                    .moveTo(
                        45,
                        135
                    )
                    .lineTo(
                        45 + pageWidth,
                        135
                    )
                    .lineWidth(1)
                    .strokeColor(border)
                    .stroke();


                // ==========================================
                // CUSTOMER / PROJECT INFORMATION
                // ==========================================

                let infoY =
                    155;


                doc
                    .fillColor(light)
                    .roundedRect(
                        45,
                        infoY,
                        pageWidth,
                        105,
                        6
                    )
                    .fill();


                const columnGap =
                    25;

                const columnWidth =
                    (pageWidth - columnGap) / 2;


                // ------------------------------------------
                // CUSTOMER
                // ------------------------------------------

                doc
                    .fillColor(orange)
                    .font("Helvetica-Bold")
                    .fontSize(10)
                    .text(
                        "BILL TO",
                        60,
                        infoY + 15
                    );


                doc
                    .fillColor(dark)
                    .font("Helvetica-Bold")
                    .fontSize(10)
                    .text(

                        quotation.customer?.fullName ||
                        "",

                        60,
                        infoY + 34,

                        {
                            width: columnWidth,
                        }

                    );


                doc
                    .fillColor(muted)
                    .font("Helvetica")
                    .fontSize(9)
                    .text(

                        quotation.customer?.company ||
                        "",

                        60,
                        infoY + 49,

                        {
                            width: columnWidth,
                        }

                    );


                doc.text(

                    quotation.customer?.phoneNumber ||
                    "",

                    60,
                    infoY + 63,

                    {
                        width: columnWidth,
                    }

                );


                doc.text(

                    quotation.customer?.email ||
                    "",

                    60,
                    infoY + 77,

                    {
                        width: columnWidth,
                    }

                );


                // ------------------------------------------
                // PROJECT
                // ------------------------------------------

                const projectX =
                    60 +
                    columnWidth +
                    columnGap;


                doc
                    .fillColor(orange)
                    .font("Helvetica-Bold")
                    .fontSize(10)
                    .text(
                        "PROJECT",
                        projectX,
                        infoY + 15
                    );


                doc
                    .fillColor(dark)
                    .font("Helvetica-Bold")
                    .fontSize(10)
                    .text(

                        quotation.project?.projectName ||
                        "—",

                        projectX,
                        infoY + 34,

                        {
                            width: columnWidth,
                        }

                    );


                doc
                    .fillColor(muted)
                    .font("Helvetica")
                    .fontSize(9)
                    .text(

                        quotation.project?.projectLocation ||
                        "—",

                        projectX,
                        infoY + 50,

                        {
                            width: columnWidth,
                        }

                    );


                doc.text(

                    quotation.project?.projectDescription ||
                    "—",

                    projectX,
                    infoY + 66,

                    {
                        width: columnWidth,
                        height: 30,
                    }

                );


                // ==========================================
                // ITEMS TABLE
                // ==========================================

                let tableY =
                    infoY + 130;


                const descriptionWidth =
                    220;

                const quantityWidth =
                    55;

                const unitWidth =
                    60;

                const priceWidth =
                    90;

                const amountWidth =
                    pageWidth -
                    descriptionWidth -
                    quantityWidth -
                    unitWidth -
                    priceWidth;


                const tableX =
                    45;


                // ------------------------------------------
                // TABLE HEADER
                // ------------------------------------------

                doc
                    .fillColor(brown)
                    .rect(
                        tableX,
                        tableY,
                        pageWidth,
                        28
                    )
                    .fill();


                doc
                    .fillColor("#FFFFFF")
                    .font("Helvetica-Bold")
                    .fontSize(8);


                doc.text(
                    "DESCRIPTION",
                    tableX + 8,
                    tableY + 9,
                    {
                        width:
                            descriptionWidth - 16,
                    }
                );


                doc.text(
                    "QTY",
                    tableX +
                        descriptionWidth,
                    tableY + 9,
                    {
                        width:
                            quantityWidth,
                        align: "center",
                    }
                );


                doc.text(
                    "UNIT",
                    tableX +
                        descriptionWidth +
                        quantityWidth,
                    tableY + 9,
                    {
                        width:
                            unitWidth,
                        align: "center",
                    }
                );


                doc.text(
                    "UNIT PRICE",
                    tableX +
                        descriptionWidth +
                        quantityWidth +
                        unitWidth,
                    tableY + 9,
                    {
                        width:
                            priceWidth,
                        align: "right",
                    }
                );


                doc.text(
                    "AMOUNT",
                    tableX +
                        descriptionWidth +
                        quantityWidth +
                        unitWidth +
                        priceWidth,
                    tableY + 9,
                    {
                        width:
                            amountWidth - 8,
                        align: "right",
                    }
                );


                tableY += 28;


                // ------------------------------------------
                // TABLE ROWS
                // ------------------------------------------

                for (
                    const item
                    of quotation.items || []
                ) {

                    const rowHeight =
                        32;


                    doc
                        .fillColor("#FFFFFF")
                        .rect(
                            tableX,
                            tableY,
                            pageWidth,
                            rowHeight
                        )
                        .fill();


                    doc
                        .strokeColor(border)
                        .rect(
                            tableX,
                            tableY,
                            pageWidth,
                            rowHeight
                        )
                        .stroke();


                    doc
                        .fillColor(dark)
                        .font("Helvetica")
                        .fontSize(8);


                    doc.text(

                        item.description ||
                        "",

                        tableX + 8,
                        tableY + 10,

                        {
                            width:
                                descriptionWidth - 16,
                            height:
                                rowHeight - 8,
                        }

                    );


                    doc.text(

                        String(
                            item.quantity || 0
                        ),

                        tableX +
                            descriptionWidth,

                        tableY + 10,

                        {
                            width:
                                quantityWidth,
                            align:
                                "center",
                        }

                    );


                    doc.text(

                        item.unit ||
                        "",

                        tableX +
                            descriptionWidth +
                            quantityWidth,

                        tableY + 10,

                        {
                            width:
                                unitWidth,
                            align:
                                "center",
                        }

                    );


                    doc.text(

                        formatCurrency(
                            item.unitPrice,
                            currency
                        ),

                        tableX +
                            descriptionWidth +
                            quantityWidth +
                            unitWidth,

                        tableY + 10,

                        {
                            width:
                                priceWidth,
                            align:
                                "right",
                        }

                    );


                    doc.text(

                        formatCurrency(
                            item.amount,
                            currency
                        ),

                        tableX +
                            descriptionWidth +
                            quantityWidth +
                            unitWidth +
                            priceWidth,

                        tableY + 10,

                        {
                            width:
                                amountWidth - 8,
                            align:
                                "right",
                        }

                    );


                    tableY += rowHeight;


                    // --------------------------------------
                    // NEW PAGE IF NECESSARY
                    // --------------------------------------

                    if (
                        tableY >
                        doc.page.height - 120
                    ) {

                        doc.addPage();

                        tableY =
                            60;

                    }

                }


                // ==========================================
                // TOTALS: subtotal, VAT, total, and the
                // total written in words
                // ==========================================

                tableY += 12;

                if (tableY > doc.page.height - 230) {
                    doc.addPage();
                    tableY = 60;
                }

                const subtotal = Number(quotation.subtotal) || 0;
                const vatAmount = quotation.vatEnabled
                    ? Number(quotation.vatAmount) || 0
                    : 0;
                const grandTotal = Number.isFinite(quotation.grandTotal)
                    ? quotation.grandTotal
                    : subtotal + vatAmount;

                const totalsX = 330;
                const totalsWidth = pageWidth - (totalsX - 45);

                const totalRows = [["Subtotal", subtotal]];

                if (quotation.vatEnabled) {
                    totalRows.push([
                        `VAT (${quotation.vatRate ?? 18}%)`,
                        vatAmount,
                    ]);
                }

                totalRows.forEach(([label, amount]) => {
                    doc
                        .fillColor(muted)
                        .font("Helvetica")
                        .fontSize(10)
                        .text(label, totalsX + 12, tableY + 6);

                    doc
                        .fillColor(dark)
                        .font("Helvetica-Bold")
                        .fontSize(10)
                        .text(
                            formatCurrency(amount, currency),
                            totalsX,
                            tableY + 6,
                            { width: totalsWidth - 12, align: "right" }
                        );

                    tableY += 22;
                });

                tableY += 4;

                doc
                    .fillColor(brown)
                    .roundedRect(totalsX, tableY, totalsWidth, 34, 4)
                    .fill();

                doc
                    .fillColor("#FFFFFF")
                    .font("Helvetica-Bold")
                    .fontSize(11)
                    .text(
                        quotation.vatEnabled ? "TOTAL (VAT INCL.)" : "TOTAL",
                        totalsX + 12,
                        tableY + 12
                    );

                doc
                    .fontSize(12)
                    .text(
                        formatCurrency(grandTotal, currency),
                        totalsX,
                        tableY + 11,
                        { width: totalsWidth - 12, align: "right" }
                    );

                tableY += 48;

                doc
                    .fillColor(muted)
                    .font("Helvetica")
                    .fontSize(9)
                    .text("Amount in words:", 45, tableY);

                doc
                    .fillColor(dark)
                    .font("Helvetica-Bold")
                    .fontSize(10)
                    .text(
                        amountInWords(grandTotal, settings.currency || currency),
                        45,
                        tableY + 13,
                        { width: pageWidth }
                    );

                tableY = doc.y + 24;

                // ==========================================
                // PAYMENT INFORMATION
                // ==========================================


                doc
                    .fillColor(orange)
                    .font("Helvetica-Bold")
                    .fontSize(11)
                    .text(
                        "PAYMENT INFORMATION",
                        45,
                        tableY
                    );


                tableY += 20;


                doc
                    .fillColor(muted)
                    .font("Helvetica")
                    .fontSize(9);


                if (settings.bankName) {

                    doc.text(
                        `Bank: ${settings.bankName}`,
                        45,
                        tableY
                    );

                    tableY += 14;

                }


                if (settings.accountName) {

                    doc.text(
                        `Account Name: ${settings.accountName}`,
                        45,
                        tableY
                    );

                    tableY += 14;

                }


                if (settings.accountNumber) {

                    doc.text(
                        `Account Number: ${settings.accountNumber}`,
                        45,
                        tableY
                    );

                    tableY += 14;

                }


                if (
                    settings.mobileMoneyNumber ||
                    settings.mobileMoneyName
                ) {

                    doc.text(

                        `Mobile Money: ${
                            settings.mobileMoneyName || ""
                        } ${
                            settings.mobileMoneyNumber || ""
                        }`,

                        45,
                        tableY

                    );

                    tableY += 14;

                }


                // ==========================================
                // TERMS AND CONDITIONS
                // ==========================================

                tableY += 18;


                if (
                    settings.termsAndConditions
                ) {

                    doc
                        .fillColor(orange)
                        .font("Helvetica-Bold")
                        .fontSize(11)
                        .text(
                            "TERMS & CONDITIONS",
                            45,
                            tableY
                        );


                    tableY += 18;


                    doc
                        .fillColor(muted)
                        .font("Helvetica")
                        .fontSize(8.5)
                        .text(

                            settings.termsAndConditions,

                            45,
                            tableY,

                            {
                                width:
                                    pageWidth,
                                lineGap:
                                    3,
                            }

                        );

                }


                // ==========================================
                // FOOTER
                // ==========================================

                const footerY =
                    doc.page.height -
                    55;


                doc
                    .moveTo(
                        45,
                        footerY - 10
                    )
                    .lineTo(
                        45 + pageWidth,
                        footerY - 10
                    )
                    .lineWidth(0.5)
                    .strokeColor(border)
                    .stroke();


                doc
                    .fillColor(muted)
                    .font("Helvetica")
                    .fontSize(8)
                    .text(

                        settings.footerMessage ||
                        "Thank you for your business.",

                        45,
                        footerY,

                        {
                            width:
                                pageWidth,
                            align:
                                "center",
                        }

                    );


                // ==========================================
                // FINISH PDF
                // ==========================================

                doc.end();

            } catch (error) {

                reject(error);

            }

        }
    );

};


// ======================================================
// EXPORT
// ======================================================

export default generateQuotationPdf;