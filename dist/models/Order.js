import { Cart } from "./Cart.js";
import { CartItem } from "./CartItem.js";
import { OrderItem } from "./OrderItem.js";
export class Order {
    _id;
    _userId;
    _items;
    _subtotal = 0;
    _tax = 0;
    _discount = 0;
    _total = 0;
    _paymentMethod;
    _status;
    _createdAt;
    _updatedAt;
    static _nextId = 1;
    static _taxRate = 0.10;
    constructor(cart, paymentMethod = "CASH", discount = 0) {
        if (cart.isEmpty())
            throw new Error("Cart tidak boleh kosong");
        if (discount < 0)
            throw new Error("Discount tidak boleh negatif");
        this._id = Order._nextId++;
        this._userId = cart.userId;
        this._items = this.convertCartItems(cart.items);
        this._paymentMethod = paymentMethod;
        this._discount = discount;
        this._status = "PENDING";
        this._createdAt = new Date();
        this._updatedAt = new Date();
        this.calculateTotal();
    }
    get id() { return this._id; }
    get userId() { return this._userId; }
    get items() { return [...this._items]; }
    get subtotal() { return this._subtotal; }
    get tax() { return this._tax; }
    get discount() { return this._discount; }
    get total() { return this._total; }
    get paymentMethod() { return this._paymentMethod; }
    get status() { return this._status; }
    get createdAt() { return new Date(this._createdAt); }
    get updatedAt() { return new Date(this._updatedAt); }
    get itemCount() { return this._items.reduce((sum, item) => sum + item.quantity, 0); }
    convertCartItems(cartItems) {
        return cartItems.map(item => new OrderItem(item.product.id, item.product.name, item.product.sku, item.quantity, item.product.price));
    }
    calculateTotal() {
        this._subtotal = this._items.reduce((sum, item) => sum + item.subtotal, 0);
        const afterDiscount = this._subtotal - this._discount;
        this._tax = afterDiscount * Order._taxRate;
        this._total = afterDiscount + this._tax;
    }
    processPayment() {
        if (this._status !== "PENDING")
            throw new Error("Order tidak dalam status PENDING");
        this._status = "PAID";
        this.touch();
    }
    startProcessing() {
        if (this._status !== "PAID")
            throw new Error("Order harus sudah dibayar");
        this._status = "PROCESSING";
        this.touch();
    }
    complete() {
        if (this._status !== "PROCESSING")
            throw new Error("Order harus dalam status PROCESSING");
        this._status = "COMPLETED";
        this.touch();
    }
    cancel() {
        if (this._status === "COMPLETED")
            throw new Error("Order yang sudah COMPLETED tidak dapat dibatalkan");
        this._status = "CANCELLED";
        this.touch();
    }
    applyDiscount(discount) {
        if (discount < 0)
            throw new Error("Discount tidak boleh negatif");
        if (discount > this._subtotal)
            throw new Error("Discount tidak boleh melebihi subtotal");
        this._discount = discount;
        this.calculateTotal();
        this.touch();
    }
    getFormattedSubtotal() { return `Rp ${this._subtotal.toLocaleString("id-ID")}`; }
    getFormattedTax() { return `Rp ${this._tax.toLocaleString("id-ID")}`; }
    getFormattedDiscount() { return `Rp ${this._discount.toLocaleString("id-ID")}`; }
    getFormattedTotal() { return `Rp ${this._total.toLocaleString("id-ID")}`; }
    toString() {
        const itemsStr = this._items.map(item => item.toString()).join("\n  ");
        return `
=== Order #${this._id} ===
User ID: ${this._userId}
Status: ${this._status}
Payment: ${this._paymentMethod}
Items:
  ${itemsStr}
---------------------------
Subtotal: ${this.getFormattedSubtotal()}
Discount: ${this.getFormattedDiscount()}
Tax (10%): ${this.getFormattedTax()}
Total: ${this.getFormattedTotal()}
Created: ${this._createdAt}
        `.trim();
    }
    touch() {
        this._updatedAt = new Date();
    }
}
//# sourceMappingURL=Order.js.map