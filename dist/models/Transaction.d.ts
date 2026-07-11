import { BaseModel } from "./BaseModel.js";
import type { Displayable } from "../interfaces/Displayable.js";
export interface TransactionDetail {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    subtotal: number;
}
export declare class Transaction extends BaseModel implements Displayable {
    private _code;
    private _userId;
    private _items;
    private _totalAmount;
    private _paymentMethod;
    private _status;
    private _transactionDate;
    private static _nextId;
    private static _taxRate;
    constructor(userId: number, paymentMethod: PaymentMethod);
    /**
     * Factory method — buat Transaction dari data database row.
     * Dipakai oleh TransactionRepository.findById().
     */
    static fromRow(data: {
        id: number;
        code: string;
        userId: number;
        items: TransactionDetail[];
        totalAmount: number;
        paymentMethod: PaymentMethod;
        status: TransactionStatus;
        transactionDate: Date;
    }): Transaction;
    get code(): string;
    get userId(): number;
    get items(): TransactionDetail[];
    get totalAmount(): number;
    get paymentMethod(): PaymentMethod;
    get status(): TransactionStatus;
    get transactionDate(): Date;
    private generateCode;
    addItem(productId: number, productName: string, price: number, quantity: number): void;
    removeItem(productId: number): void;
    calculateTotal(): void;
    complete(): void;
    fail(): void;
    getFormattedTotal(): string;
    getItemCount(): number;
    toString(): string;
    validate(): boolean;
    toDisplayString(): string;
    toDetailString(): string;
}
export type PaymentMethod = "CASH" | "QRIS" | "TRANSFER";
export type TransactionStatus = "PENDING" | "SUCCESS" | "FAILED";
//# sourceMappingURL=Transaction.d.ts.map