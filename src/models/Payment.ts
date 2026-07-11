import type { PaymentMethod } from "./Order.js";

export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

export class Payment {
    private _id: number;
    private _orderId: number;
    private _amount: number;
    private _paymentMethod: PaymentMethod;
    private _reference: string;
    private _status: PaymentStatus;
    private _paidAt: Date | null;
    private _createdAt: Date;

    private static _nextId: number = 1;

    constructor(orderId: number, amount: number, paymentMethod: PaymentMethod, reference: string = "") {
        if (orderId <= 0) throw new Error("Order ID harus lebih dari 0");
        if (amount <= 0) throw new Error("Amount harus lebih dari 0");

        this._id = Payment._nextId++;
        this._orderId = orderId;
        this._amount = amount;
        this._paymentMethod = paymentMethod;
        this._reference = reference || this.generateReference();
        this._status = "PENDING";
        this._paidAt = null;
        this._createdAt = new Date();
    }

    get id(): number { return this._id; }
    get orderId(): number { return this._orderId; }
    get amount(): number { return this._amount; }
    get paymentMethod(): PaymentMethod { return this._paymentMethod; }
    get reference(): string { return this._reference; }
    get status(): PaymentStatus { return this._status; }
    get paidAt(): Date | null { return this._paidAt ? new Date(this._paidAt) : null; }
    get createdAt(): Date { return new Date(this._createdAt); }

    private generateReference(): string {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `PAY-${timestamp}-${random}`;
    }

    process(): boolean {
        if (this._status !== "PENDING") throw new Error("Payment tidak dalam status PENDING");
        
        const success = this.simulatePayment();
        
        if (success) {
            this._status = "COMPLETED";
            this._paidAt = new Date();
        } else {
            this._status = "FAILED";
        }
        
        return success;
    }

    private simulatePayment(): boolean {
        return true;
    }

    refund(): void {
        if (this._status !== "COMPLETED") throw new Error("Hanya payment yang sudah COMPLETED dapat di-refund");
        this._status = "REFUNDED";
    }

    getFormattedAmount(): string {
        return `Rp ${this._amount.toLocaleString("id-ID")}`;
    }

    toString(): string {
        const statusIcon = this._status === "COMPLETED" ? "✓" : this._status === "FAILED" ? "✗" : this._status === "REFUNDED" ? "↩" : "⏳";
        return `[Payment#${this._id}] ${statusIcon} ${this._status} | Order#${this._orderId} | ${this._paymentMethod} | ${this.getFormattedAmount()} | Ref: ${this._reference}`;
    }
}