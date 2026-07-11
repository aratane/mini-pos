import { BaseModel } from "./BaseModel.js";
export class StockMovement extends BaseModel {
    _productId;
    _productName;
    _movementType;
    _quantity;
    _reason;
    _referenceId;
    _referenceType;
    _createdBy;
    _stockBefore;
    _stockAfter;
    constructor(id, productId, productName, movementType, quantity, reason, referenceId, referenceType, createdBy, stockBefore, stockAfter) {
        super(id);
        if (productId <= 0)
            throw new Error("Product ID harus lebih dari 0");
        if (productName.trim().length === 0)
            throw new Error("Nama produk tidak boleh kosong");
        if (quantity <= 0)
            throw new Error("Quantity harus lebih dari 0");
        if (reason.trim().length === 0)
            throw new Error("Alasan tidak boleh kosong");
        if (createdBy <= 0)
            throw new Error("Created By harus lebih dari 0");
        if (stockBefore < 0)
            throw new Error("Stok sebelum tidak boleh negatif");
        if (stockAfter < 0)
            throw new Error("Stok setelah tidak boleh negatif");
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
    get productId() { return this._productId; }
    get productName() { return this._productName; }
    get movementType() { return this._movementType; }
    get quantity() { return this._quantity; }
    get reason() { return this._reason; }
    get referenceId() { return this._referenceId; }
    get referenceType() { return this._referenceType; }
    get createdBy() { return this._createdBy; }
    get stockBefore() { return this._stockBefore; }
    get stockAfter() { return this._stockAfter; }
    static fromRow(row) {
        return new StockMovement(row.id, row.product_id, row.product_name, row.movement_type, row.quantity, row.reason, row.reference_id, row.reference_type, row.created_by, row.stock_before, row.stock_after);
    }
    toString() {
        return `[StockMovement#${this.id}] ${this._productName} | ${this._movementType} | Qty: ${this._quantity} | Stok: ${this._stockBefore} → ${this._stockAfter}`;
    }
    validate() {
        return (this._productId > 0 &&
            this._productName.length > 0 &&
            this._quantity > 0 &&
            this._reason.length > 0 &&
            this._createdBy > 0 &&
            this._stockBefore >= 0 &&
            this._stockAfter >= 0);
    }
}
//# sourceMappingURL=StockMovement.js.map