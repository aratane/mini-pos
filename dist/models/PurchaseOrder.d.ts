import { BaseModel } from "./BaseModel.js";
export interface PurchaseOrderItem {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}
export type POStatus = "DRAFT" | "ORDERED" | "RECEIVED" | "CANCELLED";
export declare class PurchaseOrder extends BaseModel {
    private _code;
    private _supplierId;
    private _status;
    private _totalAmount;
    private _notes;
    private _createdBy;
    private _receivedBy;
    private _orderedAt;
    private _receivedAt;
    private _items;
    private static _nextId;
    private static readonly _VALID_TRANSITIONS;
    constructor(supplierId: number, createdBy: number, notes?: string);
    static generateCode(): string;
    static fromRow(data: {
        id: number;
        code: string;
        supplierId: number;
        totalAmount: number;
        notes: string;
        createdBy: number;
        receivedBy: number | null;
        status: POStatus;
        orderedAt: string | null;
        receivedAt: string | null;
        createdAt: string;
    }): PurchaseOrder;
    static fromRowWithItems(data: {
        id: number;
        code: string;
        supplierId: number;
        totalAmount: number;
        notes: string;
        createdBy: number;
        receivedBy: number | null;
        status: POStatus;
        orderedAt: string | null;
        receivedAt: string | null;
        createdAt: string;
        items: PurchaseOrderItem[];
    }): PurchaseOrder;
    get code(): string;
    get supplierId(): number;
    get status(): POStatus;
    get totalAmount(): number;
    get notes(): string;
    get createdBy(): number;
    get receivedBy(): number | null;
    get orderedAt(): Date | null;
    get receivedAt(): Date | null;
    get items(): PurchaseOrderItem[];
    addItem(item: PurchaseOrderItem): void;
    removeItem(productId: number): void;
    calculateTotal(): void;
    setStatus(newStatus: POStatus, userId?: number, timestamp?: string): void;
    getFormattedTotal(): string;
    getItemCount(): number;
    validate(): boolean;
    toString(): string;
}
//# sourceMappingURL=PurchaseOrder.d.ts.map