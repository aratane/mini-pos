export interface PaymentResult {
    success: boolean;
    message: string;
    transactionCode: string;
    changeAmount?: number;
}
export interface PaymentStrategy {
    readonly methodName: string;
    processPayment(amount: number): PaymentResult;
    validatePayment(amount: number): boolean;
    getPaymentSummary(): string;
}
export type CashPaymentOptions = {
    type: "CASH";
    cashReceived: number;
};
export type QRISPaymentOptions = {
    type: "QRIS";
};
export type TransferPaymentOptions = {
    type: "TRANSFER";
    bankName: string;
};
export type CreditCardPaymentOptions = {
    type: "CREDIT_CARD";
    cardNumber: string;
    expiryDate: string;
    cvv: string;
};
export type PaymentOptions = CashPaymentOptions | QRISPaymentOptions | TransferPaymentOptions | CreditCardPaymentOptions;
//# sourceMappingURL=PaymentStrategy.d.ts.map