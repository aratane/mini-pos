import { Product } from "./Product.js";
import { CartItem } from "./CartItem.js";
export declare class Cart {
    private _id;
    private _userId;
    private _items;
    private _createdAt;
    private _updatedAt;
    private static _nextId;
    constructor(userId: number);
    get id(): number;
    get userId(): number;
    get items(): CartItem[];
    get itemCount(): number;
    get createdAt(): Date;
    get updatedAt(): Date;
    addItem(product: Product, quantity?: number): CartItem;
    removeItem(productId: number): void;
    updateItemQuantity(productId: number, quantity: number): void;
    getItem(productId: number): CartItem | undefined;
    clear(): void;
    getSubtotal(): number;
    getTotalItems(): number;
    getFormattedSubtotal(): string;
    isEmpty(): boolean;
    toString(): string;
    private touch;
}
//# sourceMappingURL=Cart.d.ts.map