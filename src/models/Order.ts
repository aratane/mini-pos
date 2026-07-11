import { Cart } from "./Cart.js";
import { CartItem } from "./CartItem.js";
import { OrderItem } from "./OrderItem.js";

export type OrderStatus = "PENDING" | "PAID" | "PROCESSING" | "COMPLETED" | "CANCELLED";
export type PaymentMethod = "CASH" | "CARD" | "E-WALLET" | "QRIS";

export class Order {
    private _id: number;
    private _userId: number;
    private _items: OrderItem[];
    private _subtotal: number = 0;
    private _tax: number = 0;
    private _discount: number = 0;
    private _total: number = 0;
    private _paymentMethod: PaymentMethod;
    private _status: OrderStatus;
    private _createdAt: Date;
    private _updatedAt: Date;

    private static _nextId: number = 1;
    private static _taxRate: number = 0.10;

    constructor(cart: Cart, paymentMethod: PaymentMethod = "CASH", discount: number = 0) {
        if (cart.isEmpty()) throw new Error("Cart tidak boleh kosong");
        if (discount < 0) throw new Error("Discount tidak boleh negatif");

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

    get id(): number { return this._id; }
    get userId(): number { return this._userId; }
    get items(): OrderItem[] { return [...this._items]; }
    get subtotal(): number { return this._subtotal; }
    get tax(): number { return this._tax; }
    get discount(): number { return this._discount; }
    get total(): number { return this._total; }
    get paymentMethod(): PaymentMethod { return this._paymentMethod; }
    get status(): OrderStatus { return this._status; }
    get createdAt(): Date { return new Date(this._createdAt); }
    get updatedAt(): Date { return new Date(this._updatedAt); }
    get itemCount(): number { return this._items.reduce((sum, item) => sum + item.quantity, 0); }

    private convertCartItems(cartItems: CartItem[]): OrderItem[] {
        return cartItems.map(item => new OrderItem(
            item.product.id,
            item.product.name,
            item.product.sku,
            item.quantity,
            item.product.price
        ));
    }

    private calculateTotal(): void {
        this._subtotal = this._items.reduce((sum, item) => sum + item.subtotal, 0);
        const afterDiscount = this._subtotal - this._discount;
        this._tax = afterDiscount * Order._taxRate;
        this._total = afterDiscount + this._tax;
    }

    processPayment(): void {
        if (this._status !== "PENDING") throw new Error("Order tidak dalam status PENDING");
        this._status = "PAID";
        this.touch();
    }

    startProcessing(): void {
        if (this._status !== "PAID") throw new Error("Order harus sudah dibayar");
        this._status = "PROCESSING";
        this.touch();
    }

    complete(): void {
        if (this._status !== "PROCESSING") throw new Error("Order harus dalam status PROCESSING");
        this._status = "COMPLETED";
        this.touch();
    }

    cancel(): void {
        if (this._status === "COMPLETED") throw new Error("Order yang sudah COMPLETED tidak dapat dibatalkan");
        this._status = "CANCELLED";
        this.touch();
    }

    applyDiscount(discount: number): void {
        if (discount < 0) throw new Error("Discount tidak boleh negatif");
        if (discount > this._subtotal) throw new Error("Discount tidak boleh melebihi subtotal");
        this._discount = discount;
        this.calculateTotal();
        this.touch();
    }

    getFormattedSubtotal(): string { return `Rp ${this._subtotal.toLocaleString("id-ID")}`; }
    getFormattedTax(): string { return `Rp ${this._tax.toLocaleString("id-ID")}`; }
    getFormattedDiscount(): string { return `Rp ${this._discount.toLocaleString("id-ID")}`; }
    getFormattedTotal(): string { return `Rp ${this._total.toLocaleString("id-ID")}`; }

    toString(): string {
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

    private touch(): void {
        this._updatedAt = new Date();
    }
}