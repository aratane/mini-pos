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
export declare class StockMovement extends BaseModel {
    private _productId;
    private _productName;
    private _movementType;
    private _quantity;
    private _reason;
    private _referenceId;
    private _referenceType;
    private _createdBy;
    private _stockBefore;
    private _stockAfter;
    constructor(id: number, productId: number, productName: string, movementType: MovementType, quantity: number, reason: string, referenceId: number | null, referenceType: ReferenceType, createdBy: number, stockBefore: number, stockAfter: number);
    get productId(): number;
    get productName(): string;
    get movementType(): MovementType;
    get quantity(): number;
    get reason(): string;
    get referenceId(): number | null;
    get referenceType(): ReferenceType;
    get createdBy(): number;
    get stockBefore(): number;
    get stockAfter(): number;
    static fromRow(row: StockMovementRow): StockMovement;
    toString(): string;
    validate(): boolean;
}
export {};
//# sourceMappingURL=StockMovement.d.ts.map