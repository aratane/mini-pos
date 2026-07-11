export class Payment {
    _id;
    _orderId;
    _amount;
    _paymentMethod;
    _reference;
    _status;
    _paidAt;
    _createdAt;
    static _nextId = 1;
    constructor(orderId, amount, paymentMethod, reference = "") {
        if (orderId <= 0)
            throw new Error("Order ID harus lebih dari 0");
        if (amount <= 0)
            throw new Error("Amount harus lebih dari 0");
        this._id = Payment._nextId++;
        this._orderId = orderId;
        this._amount = amount;
        this._paymentMethod = paymentMethod;
        this._reference = reference || this.generateReference();
        this._status = "PENDING";
        this._paidAt = null;
        this._createdAt = new Date();
    }
    get id() { return this._id; }
    get orderId() { return this._orderId; }
    get amount() { return this._amount; }
    get paymentMethod() { return this._paymentMethod; }
    get reference() { return this._reference; }
    get status() { return this._status; }
    get paidAt() { return this._paidAt ? new Date(this._paidAt) : null; }
    get createdAt() { return new Date(this._createdAt); }
    generateReference() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `PAY-${timestamp}-${random}`;
    }
    process() {
        if (this._status !== "PENDING")
            throw new Error("Payment tidak dalam status PENDING");
        const success = this.simulatePayment();
        if (success) {
            this._status = "COMPLETED";
            this._paidAt = new Date();
        }
        else {
            this._status = "FAILED";
        }
        return success;
    }
    simulatePayment() {
        return true;
    }
    refund() {
        if (this._status !== "COMPLETED")
            throw new Error("Hanya payment yang sudah COMPLETED dapat di-refund");
        this._status = "REFUNDED";
    }
    getFormattedAmount() {
        return `Rp ${this._amount.toLocaleString("id-ID")}`;
    }
    toString() {
        const statusIcon = this._status === "COMPLETED" ? "✓" : this._status === "FAILED" ? "✗" : this._status === "REFUNDED" ? "↩" : "⏳";
        return `[Payment#${this._id}] ${statusIcon} ${this._status} | Order#${this._orderId} | ${this._paymentMethod} | ${this.getFormattedAmount()} | Ref: ${this._reference}`;
    }
}
//# sourceMappingURL=Payment.js.map