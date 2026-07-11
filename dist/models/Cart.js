import { Product } from "./Product.js";
import { CartItem } from "./CartItem.js";
export class Cart {
    _id;
    _userId;
    _items;
    _createdAt;
    _updatedAt;
    static _nextId = 1;
    constructor(userId) {
        if (userId <= 0)
            throw new Error("User ID harus lebih dari 0");
        this._id = Cart._nextId++;
        this._userId = userId;
        this._items = [];
        this._createdAt = new Date();
        this._updatedAt = new Date();
    }
    get id() { return this._id; }
    get userId() { return this._userId; }
    get items() { return [...this._items]; }
    get itemCount() { return this._items.length; }
    get createdAt() { return new Date(this._createdAt); }
    get updatedAt() { return new Date(this._updatedAt); }
    addItem(product, quantity = 1) {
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
    removeItem(productId) {
        const index = this._items.findIndex(item => item.product.id === productId);
        if (index === -1)
            throw new Error("Item tidak ditemukan di cart");
        this._items.splice(index, 1);
        this.touch();
    }
    updateItemQuantity(productId, quantity) {
        const item = this._items.find(item => item.product.id === productId);
        if (!item)
            throw new Error("Item tidak ditemukan di cart");
        if (quantity <= 0) {
            this.removeItem(productId);
            return;
        }
        item.updateQuantity(quantity);
        this.touch();
    }
    getItem(productId) {
        return this._items.find(item => item.product.id === productId);
    }
    clear() {
        this._items = [];
        this.touch();
    }
    getSubtotal() {
        return this._items.reduce((sum, item) => sum + item.subtotal, 0);
    }
    getTotalItems() {
        return this._items.reduce((sum, item) => sum + item.quantity, 0);
    }
    getFormattedSubtotal() {
        return `Rp ${this.getSubtotal().toLocaleString("id-ID")}`;
    }
    isEmpty() {
        return this._items.length === 0;
    }
    toString() {
        if (this.isEmpty()) {
            return `[Cart#${this._id}] (Kosong)`;
        }
        const itemStrings = this._items.map(item => item.toString()).join(", ");
        return `[Cart#${this._id}] ${itemStrings} | Total: ${this.getFormattedSubtotal()}`;
    }
    touch() {
        this._updatedAt = new Date();
    }
}
//# sourceMappingURL=Cart.js.map