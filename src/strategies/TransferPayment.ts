import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";

type BankCode = "BCA" | "BNI" | "BRI" | "MANDIRI";

const SUPPORTED_BANKS: BankCode[] = ["BCA", "BNI", "BRI", "MANDIRI"];

const BANK_CODES: Record<BankCode, string> = {
    BCA: "141",
    BNI: "009",
    BRI: "002",
    MANDIRI: "888"
};

const VA_FORMATS: Record<BankCode, (rand: number) => string> = {
    BCA: (rand: number) => `${BANK_CODES.BCA}${rand.toString().padStart(10, "0")}`,
    BNI: (rand: number) => `${BANK_CODES.BNI}${rand.toString().padStart(10, "0")}`,
    BRI: (rand: number) => `88${rand.toString().padStart(10, "0")}`,
    MANDIRI: (rand: number) => `${BANK_CODES.MANDIRI}${rand.toString().padStart(10, "0")}`
};

/**
 * Pembayaran transfer bank (simulasi).
 * Generate nomor Virtual Account dummy dan simulasikan konfirmasi manual.
 */
export class TransferPayment implements PaymentStrategy {
    readonly methodName = "TRANSFER";
    private bankName: BankCode;

    constructor(bankName: string = "BCA") {
        const normalized = bankName.toUpperCase() as BankCode;
        if (!SUPPORTED_BANKS.includes(normalized)) {
            throw new Error(`Bank tidak didukung. Pilihan: ${SUPPORTED_BANKS.join(", ")}`);
        }
        this.bankName = normalized;
    }

    getSupportedBanks(): string[] {
        return [...SUPPORTED_BANKS];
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

        const vaNumber = this.generateVANumber();
        const transactionCode = `TRF-${Date.now()}`;

        return {
            success: true,
            message: `Transfer ${this.bankName} berhasil. VA: ${vaNumber}, Jumlah: Rp ${amount.toLocaleString("id-ID")}`,
            transactionCode: transactionCode
        };
    }

    getPaymentSummary(): string {
        return `Transfer Payment (${this.bankName}): VA ${this.generateVANumber()}`;
    }

    private generateVANumber(): string {
        const bankCode = BANK_CODES[this.bankName];
        const random = Math.floor(Math.random() * 10_000_000_000);
        return VA_FORMATS[this.bankName](random);
    }
}