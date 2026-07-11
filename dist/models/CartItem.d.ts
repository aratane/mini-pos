import { Product } from "./Product.js";
export declare class CartItem {
    private _product;
    private _quantity;
    constructor(product: Product, quantity: number);
    get product(): Product;
    get quantity(): number;
    get subtotal(): number;
    updateQuantity(newQty: number): void;
    toString(): string;
}
//# sourceMappingURL=CartItem.d.ts.map