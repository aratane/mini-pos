import type { PaymentStrategy, PaymentOptions } from "../interfaces/PaymentStrategy.js";
import { CashPayment } from "./CashPayment.js";
import { QRISPayment } from "./QRISPayment.js";
import { TransferPayment } from "./TransferPayment.js";
import { CreditCardPayment } from "./CreditCardPayment.js";

export class PaymentFactory {
    /**
     * Buat payment strategy dari discriminated union.
     */
    static create(options: PaymentOptions): PaymentStrategy;

    /**
     * Buat payment strategy dari type + options sederhana.
     */
    static create(type: "CASH", options: { cashReceived: number }): PaymentStrategy;
    static create(type: "QRIS"): PaymentStrategy;
    static create(type: "TRANSFER", options: { bankName: string }): PaymentStrategy;
    static create(type: "CREDIT_CARD", options: { cardNumber: string; expiryDate: string; cvv: string }): PaymentStrategy;

    static create(typeOrOptions: any, options?: any): PaymentStrategy {
        if (typeof typeOrOptions === "string") {
            const type = typeOrOptions;
            switch (type) {
                case "CASH":
                    return new CashPayment(options.cashReceived);
                case "QRIS":
                    return new QRISPayment();
                case "TRANSFER":
                    return new TransferPayment(options.bankName);
                case "CREDIT_CARD":
                    return new CreditCardPayment(options.cardNumber, options.expiryDate, options.cvv);
                default:
                    throw new Error(`Payment method ${type} tidak dikenal`);
            }
        }
        // Fallback ke discriminated union style
        const opts = typeOrOptions as PaymentOptions;
        switch (opts.type) {
            case "CASH":
                return new CashPayment(opts.cashReceived);
            case "QRIS":
                return new QRISPayment();
            case "TRANSFER":
                return new TransferPayment(opts.bankName);
            case "CREDIT_CARD":
                return new CreditCardPayment(opts.cardNumber, opts.expiryDate, opts.cvv);
            default:
                const _exhaustive: never = opts;
                throw new Error(`Payment method tidak dikenal`);
        }
    }

    static getAvailableMethods(): string[] {
        return ["CASH", "QRIS", "TRANSFER", "CREDIT_CARD"];
    }
}
