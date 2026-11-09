// ======================================================
// AMOUNT IN WORDS
// 2,450,000 -> "Two Million Four Hundred Fifty Thousand
// Uganda Shillings Only"
// ======================================================

const ONES = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
];

const TENS = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

const SCALES = ["", "Thousand", "Million", "Billion", "Trillion"];

const belowThousand = (number) => {
    const words = [];
    const hundreds = Math.floor(number / 100);
    const rest = number % 100;

    if (hundreds) {
        words.push(`${ONES[hundreds]} Hundred`);
    }

    if (rest) {
        if (rest < 20) {
            words.push(ONES[rest]);
        } else {
            const tens = TENS[Math.floor(rest / 10)];
            const ones = ONES[rest % 10];
            words.push(ones ? `${tens}-${ones}` : tens);
        }
    }

    return words.join(" ");
};

export const numberToWords = (value) => {
    let number = Math.floor(Math.abs(Number(value) || 0));

    if (number === 0) {
        return "Zero";
    }

    const parts = [];
    let scale = 0;

    while (number > 0 && scale < SCALES.length) {
        const chunk = number % 1000;

        if (chunk) {
            parts.unshift(
                [belowThousand(chunk), SCALES[scale]].filter(Boolean).join(" ")
            );
        }

        number = Math.floor(number / 1000);
        scale += 1;
    }

    return parts.join(" ");
};

// Currency names for the amount-in-words line.
const CURRENCY_NAMES = {
    UGX: "Uganda Shillings",
    USD: "US Dollars",
    KES: "Kenya Shillings",
    TZS: "Tanzania Shillings",
    RWF: "Rwanda Francs",
};

export const amountInWords = (value, currency = "UGX") => {
    const name = CURRENCY_NAMES[currency] || currency;
    return `${numberToWords(value)} ${name} Only`;
};
