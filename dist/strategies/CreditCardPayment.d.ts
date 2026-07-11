import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";
/**
 * Pembayaran dengan kartu kredit.
 */
export declare class CreditCardPayment implements PaymentStrategy {
    readonly methodName = "CREDIT_CARD";
    private cardNumber;
    private expiryDate;
    private cvv;
    constructor(cardNumber: string, expiryDate: string, cvv: string);
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
    getPaymentSummary(): string;
}
//# sourceMappingURL=CreditCardPayment.d.ts.map