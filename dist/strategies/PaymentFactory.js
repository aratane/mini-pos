import { CashPayment } from "./CashPayment.js";
import { QRISPayment } from "./QRISPayment.js";
import { TransferPayment } from "./TransferPayment.js";
import { CreditCardPayment } from "./CreditCardPayment.js";
export class PaymentFactory {
    static create(typeOrOptions, options) {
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
        const opts = typeOrOptions;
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
                const _exhaustive = opts;
                throw new Error(`Payment method tidak dikenal`);
        }
    }
    static getAvailableMethods() {
        return ["CASH", "QRIS", "TRANSFER", "CREDIT_CARD"];
    }
}
//# sourceMappingURL=PaymentFactory.js.map