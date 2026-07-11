import { BaseModel } from "./BaseModel.js";

export interface PurchaseOrderItem {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

export type POStatus = "DRAFT" | "ORDERED" | "RECEIVED" | "CANCELLED";

export class PurchaseOrder extends BaseModel {
    private _code: string;
    private _supplierId: number;
    private _status: POStatus;
    private _totalAmount: number;
    private _notes: string;
    private _createdBy: number;
    private _receivedBy: number | null;
    private _orderedAt: Date | null;
    private _receivedAt: Date | null;
    private _items: PurchaseOrderItem[];

    private static _nextId: number = 1;

    private static readonly _VALID_TRANSITIONS: Record<POStatus, POStatus[]> = {
        DRAFT: ["ORDERED", "CANCELLED"],
        ORDERED: ["RECEIVED", "CANCELLED"],
        RECEIVED: [],
        CANCELLED: [],
    };

    constructor(supplierId: number, createdBy: number, notes: string = "") {
        super(PurchaseOrder._nextId++);

        if (supplierId <= 0) throw new Error("Supplier ID harus lebih dari 0");
        if (createdBy <= 0) throw new Error("User ID harus lebih dari 0");

        this._code = PurchaseOrder.generateCode();
        this._supplierId = supplierId;
        this._status = "DRAFT";
        this._totalAmount = 0;
        this._notes = notes.trim();
        this._createdBy = createdBy;
        this._receivedBy = null;
        this._orderedAt = null;
        this._receivedAt = null;
        this._items = [];
    }

    static generateCode(): string {
        const now = new Date();
        const date = now.toISOString().slice(0, 10).replace(/-/g, "");
        const rand = Math.floor(1000 + Math.random() * 9000);
        return `PO-${date}-${rand}`;
    }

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
    }): PurchaseOrder {
        const po = new PurchaseOrder(data.supplierId, data.createdBy, data.notes);
        (po as any)._id = data.id;
        po._code = data.code;
        po._totalAmount = data.totalAmount;
        po._status = data.status;
        po._receivedBy = data.receivedBy;
        po._orderedAt = data.orderedAt ? new Date(data.orderedAt) : null;
        po._receivedAt = data.receivedAt ? new Date(data.receivedAt) : null;
        if (data.createdAt) {
            (po as any)._createdAt = new Date(data.createdAt);
        }
        return po;
    }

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
    }): PurchaseOrder {
        const po = PurchaseOrder.fromRow(data);
        po._items = data.items.map(item => ({ ...item }));
        return po;
    }

    get code(): string { return this._code; }
    get supplierId(): number { return this._supplierId; }
    get status(): POStatus { return this._status; }
    get totalAmount(): number { return this._totalAmount; }
    get notes(): string { return this._notes; }
    get createdBy(): number { return this._createdBy; }
    get receivedBy(): number | null { return this._receivedBy; }
    get orderedAt(): Date | null { return this._orderedAt ? new Date(this._orderedAt) : null; }
    get receivedAt(): Date | null { return this._receivedAt ? new Date(this._receivedAt) : null; }
    get items(): PurchaseOrderItem[] { return [...this._items]; }

    addItem(item: PurchaseOrderItem): void {
        if (item.productId <= 0) throw new Error("Product ID harus lebih dari 0");
        if (item.productName.trim().length === 0) throw new Error("Nama produk tidak boleh kosong");
        if (item.quantity <= 0) throw new Error("Quantity harus lebih dari 0");
        if (item.unitPrice <= 0) throw new Error("Harga satuan harus lebih dari 0");

        const subtotal = item.quantity * item.unitPrice;
        const existingItem = this._items.find(i => i.productId === item.productId);
        if (existingItem) {
            existingItem.quantity += item.quantity;
            existingItem.subtotal = existingItem.quantity * existingItem.unitPrice;
        } else {
            this._items.push({
                productId: item.productId,
                productName: item.productName.trim(),
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal,
            });
        }

        this.calculateTotal();
    }

    removeItem(productId: number): void {
        const index = this._items.findIndex(item => item.productId === productId);
        if (index === -1) throw new Error("Item tidak ditemukan");
        this._items.splice(index, 1);
        this.calculateTotal();
    }

    calculateTotal(): void {
        this._totalAmount = this._items.reduce((sum, item) => sum + item.subtotal, 0);
    }

    setStatus(newStatus: POStatus, userId?: number, timestamp?: string): void {
        const allowed = PurchaseOrder._VALID_TRANSITIONS[this._status];
        if (!allowed.includes(newStatus)) {
            throw new Error(
                `Tidak dapat mengubah status dari ${this._status} ke ${newStatus}`
            );
        }

        if (newStatus === "ORDERED") {
            if (this._items.length === 0) throw new Error("Tidak ada item dalam purchase order");
            this._orderedAt = timestamp ? new Date(timestamp) : new Date();
        }

        if (newStatus === "RECEIVED") {
            if (!userId || userId <= 0) throw new Error("User ID penerima harus valid");
            this._receivedBy = userId;
            this._receivedAt = timestamp ? new Date(timestamp) : new Date();
        }

        this._status = newStatus;
    }

    getFormattedTotal(): string {
        return `Rp ${this._totalAmount.toLocaleString("id-ID")}`;
    }

    getItemCount(): number {
        return this._items.reduce((sum, item) => sum + item.quantity, 0);
    }

    validate(): boolean {
        return this._supplierId > 0 && this._createdBy > 0 && this._code.length > 0;
    }

    override toString(): string {
        const itemsStr = this._items.length > 0
            ? this._items.map(item =>
                `${item.productName} x${item.quantity} @ Rp ${item.unitPrice.toLocaleString("id-ID")} = Rp ${item.subtotal.toLocaleString("id-ID")}`
              ).join("\n  ")
            : "(kosong)";

        return `
=== Purchase Order ${this._code} ===
Status: ${this._status}
Supplier ID: ${this._supplierId}
Dibuat oleh: ${this._createdBy}
Items:
  ${itemsStr}
---------------------------
Total: ${this.getFormattedTotal()}
Item Count: ${this.getItemCount()}
        `.trim();
    }
}
