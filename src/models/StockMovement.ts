import { BaseModel } from "./BaseModel.js";

type MovementType = "IN" | "OUT" | "ADJUSTMENT";
type ReferenceType = "PURCHASE" | "SALE" | "ADJUSTMENT";

interface StockMovementRow {
    id: number;
    product_id: number;
    product_name: string;
    movement_type: string;
    quantity: number;
    reason: string;
    reference_id: number | null;
    reference_type: string;
    created_by: number;
    stock_before: number;
    stock_after: number;
    created_at: string;
}

export class StockMovement extends BaseModel {
    private _productId: number;
    private _productName: string;
    private _movementType: MovementType;
    private _quantity: number;
    private _reason: string;
    private _referenceId: number | null;
    private _referenceType: ReferenceType;
    private _createdBy: number;
    private _stockBefore: number;
    private _stockAfter: number;

    constructor(
        id: number,
        productId: number,
        productName: string,
        movementType: MovementType,
        quantity: number,
        reason: string,
        referenceId: number | null,
        referenceType: ReferenceType,
        createdBy: number,
        stockBefore: number,
        stockAfter: number
    ) {
        super(id);
        if (productId <= 0) throw new Error("Product ID harus lebih dari 0");
        if (productName.trim().length === 0) throw new Error("Nama produk tidak boleh kosong");
        if (quantity <= 0) throw new Error("Quantity harus lebih dari 0");
        if (reason.trim().length === 0) throw new Error("Alasan tidak boleh kosong");
        if (createdBy <= 0) throw new Error("Created By harus lebih dari 0");
        if (stockBefore < 0) throw new Error("Stok sebelum tidak boleh negatif");
        if (stockAfter < 0) throw new Error("Stok setelah tidak boleh negatif");

        this._productId = productId;
        this._productName = productName.trim();
        this._movementType = movementType;
        this._quantity = quantity;
        this._reason = reason.trim();
        this._referenceId = referenceId;
        this._referenceType = referenceType;
        this._createdBy = createdBy;
        this._stockBefore = stockBefore;
        this._stockAfter = stockAfter;
    }

    get productId(): number { return this._productId; }
    get productName(): string { return this._productName; }
    get movementType(): MovementType { return this._movementType; }
    get quantity(): number { return this._quantity; }
    get reason(): string { return this._reason; }
    get referenceId(): number | null { return this._referenceId; }
    get referenceType(): ReferenceType { return this._referenceType; }
    get createdBy(): number { return this._createdBy; }
    get stockBefore(): number { return this._stockBefore; }
    get stockAfter(): number { return this._stockAfter; }

    static fromRow(row: StockMovementRow): StockMovement {
        return new StockMovement(
            row.id,
            row.product_id,
            row.product_name,
            row.movement_type as MovementType,
            row.quantity,
            row.reason,
            row.reference_id,
            row.reference_type as ReferenceType,
            row.created_by,
            row.stock_before,
            row.stock_after
        );
    }

    override toString(): string {
        return `[StockMovement#${this.id}] ${this._productName} | ${this._movementType} | Qty: ${this._quantity} | Stok: ${this._stockBefore} → ${this._stockAfter}`;
    }

    validate(): boolean {
        return (
            this._productId > 0 &&
            this._productName.length > 0 &&
            this._quantity > 0 &&
            this._reason.length > 0 &&
            this._createdBy > 0 &&
            this._stockBefore >= 0 &&
            this._stockAfter >= 0
        );
    }
}