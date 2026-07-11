import type { PaymentMethod } from "./Order.js";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";
export declare class Payment {
    private _id;
    private _orderId;
    private _amount;
    private _paymentMethod;
    private _reference;
    private _status;
    private _paidAt;
    private _createdAt;
    private static _nextId;
    constructor(orderId: number, amount: number, paymentMethod: PaymentMethod, reference?: string);
    get id(): number;
    get orderId(): number;
    get amount(): number;
    get paymentMethod(): PaymentMethod;
    get reference(): string;
    get status(): PaymentStatus;
    get paidAt(): Date | null;
    get createdAt(): Date;
    private generateReference;
    process(): boolean;
    private simulatePayment;
    refund(): void;
    getFormattedAmount(): string;
    toString(): string;
}
//# sourceMappingURL=Payment.d.ts.map