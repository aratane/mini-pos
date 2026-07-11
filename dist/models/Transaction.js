import { BaseModel } from "./BaseModel.js";
export class Transaction extends BaseModel {
    _code;
    _userId;
    _items;
    _totalAmount;
    _paymentMethod;
    _status;
    _transactionDate;
    static _nextId = 1;
    static _taxRate = 0.10;
    constructor(userId, paymentMethod) {
        super(Transaction._nextId++);
        if (userId <= 0)
            throw new Error("User ID harus lebih dari 0");
        this._code = this.generateCode();
        this._userId = userId;
        this._items = [];
        this._totalAmount = 0;
        this._paymentMethod = paymentMethod;
        this._status = "PENDING";
        this._transactionDate = new Date();
    }
    /**
     * Factory method — buat Transaction dari data database row.
     * Dipakai oleh TransactionRepository.findById().
     */
    static fromRow(data) {
        const t = new Transaction(data.userId, data.paymentMethod);
        // Override nilai yang di-set oleh constructor dengan data dari DB
        t._id = data.id;
        t._code = data.code;
        t._items = data.items;
        t._totalAmount = data.totalAmount;
        t._status = data.status;
        t._transactionDate = data.transactionDate;
        return t;
    }
    get code() { return this._code; }
    get userId() { return this._userId; }
    get items() { return [...this._items]; }
    get totalAmount() { return this._totalAmount; }
    get paymentMethod() { return this._paymentMethod; }
    get status() { return this._status; }
    get transactionDate() { return new Date(this._transactionDate); }
    generateCode() {
        const timestamp = Date.now().toString(36).toUpperCase();
        return `TRX-${timestamp}`;
    }
    addItem(productId, productName, price, quantity) {
        if (productId <= 0)
            throw new Error("Product ID harus lebih dari 0");
        if (productName.trim().length === 0)
            throw new Error("Nama produk tidak boleh kosong");
        if (price <= 0)
            throw new Error("Harga harus lebih dari 0");
        if (quantity <= 0)
            throw new Error("Quantity harus lebih dari 0");
        const subtotal = price * quantity;
        const existingItem = this._items.find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
            existingItem.subtotal = existingItem.price * existingItem.quantity;
        }
        else {
            this._items.push({ productId, productName, price, quantity, subtotal });
        }
        this.calculateTotal();
    }
    removeItem(productId) {
        const index = this._items.findIndex(item => item.productId === productId);
        if (index === -1)
            throw new Error("Item tidak ditemukan");
        this._items.splice(index, 1);
        this.calculateTotal();
    }
    calculateTotal() {
        const subtotal = this._items.reduce((sum, item) => sum + item.subtotal, 0);
        const tax = subtotal * Transaction._taxRate;
        this._totalAmount = subtotal + tax;
    }
    complete() {
        if (this._items.length === 0)
            throw new Error("Tidak ada item dalam transaksi");
        if (this._status !== "PENDING")
            throw new Error("Transaksi tidak dalam status PENDING");
        this._status = "SUCCESS";
    }
    fail() {
        if (this._status !== "PENDING")
            throw new Error("Transaksi tidak dalam status PENDING");
        this._status = "FAILED";
    }
    getFormattedTotal() {
        return `Rp ${this._totalAmount.toLocaleString("id-ID")}`;
    }
    getItemCount() {
        return this._items.reduce((sum, item) => sum + item.quantity, 0);
    }
    toString() {
        const statusIcon = this._status === "SUCCESS" ? "✓" : this._status === "FAILED" ? "✗" : "⏳";
        const itemsStr = this._items.map(item => `${item.productName} x${item.quantity} @ Rp ${item.price.toLocaleString("id-ID")} = Rp ${item.subtotal.toLocaleString("id-ID")}`).join("\n  ");
        return `
=== Transaksi ${this._code} ===
${statusIcon} ${this._status} | ${this._paymentMethod}
User ID: ${this._userId}
Items:
  ${itemsStr}
---------------------------
Total: ${this.getFormattedTotal()}
Item Count: ${this.getItemCount()}
Date: ${this._transactionDate.toLocaleString("id-ID")}
        `.trim();
    }
    validate() {
        return this._userId > 0 && this._items.length > 0 && this._totalAmount > 0;
    }
    toDisplayString() {
        return `${this._code} | ${this._paymentMethod} | ${this.getFormattedTotal()} | ${this._status}`;
    }
    toDetailString() {
        return `Transaksi: ${this._code}\nUser ID: ${this._userId}\nStatus: ${this._status}\nMetode: ${this._paymentMethod}\nTotal: ${this.getFormattedTotal()}\nItems: ${this.getItemCount()}\nTanggal: ${this._transactionDate.toLocaleString("id-ID")}`;
    }
}
//# sourceMappingURL=Transaction.js.map