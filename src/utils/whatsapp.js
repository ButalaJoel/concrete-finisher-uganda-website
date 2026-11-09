// ======================================================
// WHATSAPP HELPERS
// ======================================================

// Turn a Ugandan phone number into the international
// digits WhatsApp expects: "0786 713906" -> "256786713906".
export const toWhatsAppNumber = (phone) => {
    let digits = String(phone || "").replace(/\D/g, "");

    if (digits.startsWith("00")) {
        digits = digits.slice(2);
    }

    // Local format: 07xx xxx xxx
    if (digits.length === 10 && digits.startsWith("0")) {
        digits = `256${digits.slice(1)}`;
    }

    // Missing country code: 7xx xxx xxx
    if (digits.length === 9 && digits.startsWith("7")) {
        digits = `256${digits}`;
    }

    return digits.length >= 10 && digits.length <= 15 ? digits : "";
};

const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

// Message + click-to-chat link for a saved quotation.
export const buildQuotationWhatsAppLink = ({ quotation, totalText }) => {
    const customer = quotation.customer || {};
    const project = quotation.project || {};
    const firstName = (customer.fullName || "").trim().split(/\s+/)[0];
    const validUntil = formatDate(quotation.validUntil);

    const lines = [
        `Hello${firstName ? ` ${firstName}` : ""},`,
        "",
        `Please find attached quotation *${quotation.quotationNumber}* from Concrete Finisher Uganda${project.projectName ? ` for ${project.projectName}` : ""}.`,
        "",
        `Total: *${totalText}*${quotation.vatEnabled ? " (VAT inclusive)" : ""}`,
        validUntil ? `Valid until: ${validUntil}` : "",
        "",
        "Reply here or call us if you have any questions.",
        "Concrete Finisher Uganda",
    ].filter((line, index, all) => line !== "" || all[index - 1] !== "");

    const message = lines.join("\n").trim();
    const number = toWhatsAppNumber(customer.phoneNumber);

    return {
        message,
        link: number
            ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
            : "",
    };
};
