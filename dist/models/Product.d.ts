import { BaseModel } from "./BaseModel.js";
import type { Displayable } from "../interfaces/Displayable.js";
export declare class Product extends BaseModel implements Displayable {
    private _sku;
    private _name;
    private _price;
    private _stock;
    private _categoryId;
    private _description;
    private _isActive;
    constructor(id: number, sku: string, name: string, price: number, stock: number, categoryId: number, description?: string);
    get sku(): string;
    get name(): string;
    get price(): number;
    get stock(): number;
    get categoryId(): number;
    get description(): string;
    get isActive(): boolean;
    get isLowStock(): boolean;
    set name(value: string);
    set price(value: number);
    set description(value: string);
    set categoryId(value: number);
    reduceStock(qty: number): void;
    addStock(qty: number): void;
    deactivate(): void;
    activate(): void;
    toString(): string;
    validate(): boolean;
    toDisplayString(): string;
    toDetailString(): string;
}
//# sourceMappingURL=Product.d.ts.map