const SUPPORTED_BANKS = ["BCA", "BNI", "BRI", "MANDIRI"];
const BANK_CODES = {
    BCA: "141",
    BNI: "009",
    BRI: "002",
    MANDIRI: "888"
};
const VA_FORMATS = {
    BCA: (rand) => `${BANK_CODES.BCA}${rand.toString().padStart(10, "0")}`,
    BNI: (rand) => `${BANK_CODES.BNI}${rand.toString().padStart(10, "0")}`,
    BRI: (rand) => `88${rand.toString().padStart(10, "0")}`,
    MANDIRI: (rand) => `${BANK_CODES.MANDIRI}${rand.toString().padStart(10, "0")}`
};
/**
 * Pembayaran transfer bank (simulasi).
 * Generate nomor Virtual Account dummy dan simulasikan konfirmasi manual.
 */
export class TransferPayment {
    methodName = "TRANSFER";
    bankName;
    constructor(bankName = "BCA") {
        const normalized = bankName.toUpperCase();
        if (!SUPPORTED_BANKS.includes(normalized)) {
            throw new Error(`Bank tidak didukung. Pilihan: ${SUPPORTED_BANKS.join(", ")}`);
        }
        this.bankName = normalized;
    }
    getSupportedBanks() {
        return [...SUPPORTED_BANKS];
    }
    validatePayment(amount) {
        return amount > 0;
    }
    processPayment(amount) {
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
    getPaymentSummary() {
        return `Transfer Payment (${this.bankName}): VA ${this.generateVANumber()}`;
    }
    generateVANumber() {
        const bankCode = BANK_CODES[this.bankName];
        const random = Math.floor(Math.random() * 10_000_000_000);
        return VA_FORMATS[this.bankName](random);
    }
}
//# sourceMappingURL=TransferPayment.js.map