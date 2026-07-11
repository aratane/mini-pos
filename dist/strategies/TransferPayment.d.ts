import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";
/**
 * Pembayaran transfer bank (simulasi).
 * Generate nomor Virtual Account dummy dan simulasikan konfirmasi manual.
 */
export declare class TransferPayment implements PaymentStrategy {
    readonly methodName = "TRANSFER";
    private bankName;
    constructor(bankName?: string);
    getSupportedBanks(): string[];
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
    getPaymentSummary(): string;
    private generateVANumber;
}
//# sourceMappingURL=TransferPayment.d.ts.map