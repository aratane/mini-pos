import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";

/**
 * Validasi kartu kredit.
 */
function validateCardNumber(cardNumber: string): boolean {
    const cleaned = cardNumber.replace(/\s/g, "");
    return /^\d{16}$/.test(cleaned);
}

function validateExpiryDate(expiry: string): boolean {
    const match = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!match) return false;

    const month = parseInt(match[1]!, 10);
    const year = parseInt(match[2]!, 10) + 2000;

    if (month < 1 || month > 12) return false;

    const now = new Date();
    const expiryDate = new Date(year, month - 1);

    return expiryDate > now;
}

function validateCVV(cvv: string): boolean {
    return /^\d{3,4}$/.test(cvv);
}

/**
 * Pembayaran dengan kartu kredit.
 */
export class CreditCardPayment implements PaymentStrategy {
    readonly methodName = "CREDIT_CARD";
    private cardNumber: string;
    private expiryDate: string;
    private cvv: string;

    constructor(cardNumber: string, expiryDate: string, cvv: string) {
        this.cardNumber = cardNumber.replace(/\s/g, "");

        if (!validateCardNumber(this.cardNumber)) {
            throw new Error("Nomor kartu harus 16 digit");
        }

        if (!validateExpiryDate(expiryDate)) {
            throw new Error("Expiry date tidak valid (format: MM/YY)");
        }

        if (!validateCVV(cvv)) {
            throw new Error("CVV harus 3-4 digit");
        }

        this.expiryDate = expiryDate;
        this.cvv = cvv;
    }

    validatePayment(amount: number): boolean {
        return amount > 0;
    }

    processPayment(amount: number): PaymentResult {
        if (amount <= 0) {
            return {
                success: false,
                message: "Jumlah pembayaran harus lebih dari 0",
                transactionCode: ""
            };
        }

        const maskedCard = this.cardNumber.slice(-4).padStart(16, "*");
        const transactionCode = `CCD-${Date.now()}`;

        return {
            success: true,
            message: `Credit Card payment berhasil. Kartu: ${maskedCard}, Jumlah: Rp ${amount.toLocaleString("id-ID")}`,
            transactionCode: transactionCode
        };
    }

    getPaymentSummary(): string {
        const maskedCard = this.cardNumber.slice(-4).padStart(16, "*");
        return `Credit Card: **** **** **** ${maskedCard}`;
    }
}