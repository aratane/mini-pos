import type { PaymentStrategy, PaymentOptions } from "../interfaces/PaymentStrategy.js";
export declare class PaymentFactory {
    /**
     * Buat payment strategy dari discriminated union.
     */
    static create(options: PaymentOptions): PaymentStrategy;
    /**
     * Buat payment strategy dari type + options sederhana.
     */
    static create(type: "CASH", options: {
        cashReceived: number;
    }): PaymentStrategy;
    static create(type: "QRIS"): PaymentStrategy;
    static create(type: "TRANSFER", options: {
        bankName: string;
    }): PaymentStrategy;
    static create(type: "CREDIT_CARD", options: {
        cardNumber: string;
        expiryDate: string;
        cvv: string;
    }): PaymentStrategy;
    static getAvailableMethods(): string[];
}
//# sourceMappingURL=PaymentFactory.d.ts.map