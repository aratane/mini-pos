import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";
/**
 * Pembayaran tunai (cash).
 * Menvalidasi apakah uang yang diterima cukup dan menghitung kembalian.
 */
export declare class CashPayment implements PaymentStrategy {
    readonly methodName = "CASH";
    private cashReceived;
    private changeAmount;
    constructor(cashReceived: number);
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
    getPaymentSummary(): string;
}
//# sourceMappingURL=CashPayment.d.ts.map