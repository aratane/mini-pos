import { Product } from "./Product.js";
import { CartItem } from "./CartItem.js";

export class Cart {
    private _id: number;
    private _userId: number;
    private _items: CartItem[];
    private _createdAt: Date;
    private _updatedAt: Date;

    private static _nextId: number = 1;

    constructor(userId: number) {
        if (userId <= 0) throw new Error("User ID harus lebih dari 0");

        this._id = Cart._nextId++;
        this._userId = userId;
        this._items = [];
        this._createdAt = new Date();
        this._updatedAt = new Date();
    }

    get id(): number { return this._id; }
    get userId(): number { return this._userId; }
    get items(): CartItem[] { return [...this._items]; }
    get itemCount(): number { return this._items.length; }
    get createdAt(): Date { return new Date(this._createdAt); }
    get updatedAt(): Date { return new Date(this._updatedAt); }

    addItem(product: Product, quantity: number = 1): CartItem {
        const existingItem = this._items.find(item => item.product.id === product.id);

        if (existingItem) {
            const newQty = existingItem.quantity + quantity;
            existingItem.updateQuantity(newQty);
            this.touch();
            return existingItem;
        }

        const newItem = new CartItem(product, quantity);
        this._items.push(newItem);
        this.touch();
        return newItem;
    }

    removeItem(productId: number): void {
        const index = this._items.findIndex(item => item.product.id === productId);
        if (index === -1) throw new Error("Item tidak ditemukan di cart");

        this._items.splice(index, 1);
        this.touch();
    }

    updateItemQuantity(productId: number, quantity: number): void {
        const item = this._items.find(item => item.product.id === productId);
        if (!item) throw new Error("Item tidak ditemukan di cart");

        if (quantity <= 0) {
            this.removeItem(productId);
            return;
        }

        item.updateQuantity(quantity);
        this.touch();
    }

    getItem(productId: number): CartItem | undefined {
        return this._items.find(item => item.product.id === productId);
    }

    clear(): void {
        this._items = [];
        this.touch();
    }

    getSubtotal(): number {
        return this._items.reduce((sum, item) => sum + item.subtotal, 0);
    }

    getTotalItems(): number {
        return this._items.reduce((sum, item) => sum + item.quantity, 0);
    }

    getFormattedSubtotal(): string {
        return `Rp ${this.getSubtotal().toLocaleString("id-ID")}`;
    }

    isEmpty(): boolean {
        return this._items.length === 0;
    }

    toString(): string {
        if (this.isEmpty()) {
            return `[Cart#${this._id}] (Kosong)`;
        }

        const itemStrings = this._items.map(item => item.toString()).join(", ");
        return `[Cart#${this._id}] ${itemStrings} | Total: ${this.getFormattedSubtotal()}`;
    }

    private touch(): void {
        this._updatedAt = new Date();
    }
}