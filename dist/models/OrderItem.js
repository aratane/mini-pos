export class OrderItem {
    _productId;
    _productName;
    _sku;
    _quantity;
    _unitPrice;
    _subtotal;
    constructor(productId, productName, sku, quantity, unitPrice) {
        if (productId <= 0)
            throw new Error("Product ID harus lebih dari 0");
        if (quantity <= 0)
            throw new Error("Quantity harus lebih dari 0");
        if (unitPrice <= 0)
            throw new Error("Unit price harus lebih dari 0");
        this._productId = productId;
        this._productName = productName;
        this._sku = sku;
        this._quantity = quantity;
        this._unitPrice = unitPrice;
        this._subtotal = quantity * unitPrice;
    }
    get productId() { return this._productId; }
    get productName() { return this._productName; }
    get sku() { return this._sku; }
    get quantity() { return this._quantity; }
    get unitPrice() { return this._unitPrice; }
    get subtotal() { return this._subtotal; }
    toString() {
        const formattedPrice = this._unitPrice.toLocaleString("id-ID");
        const formattedSubtotal = this._subtotal.toLocaleString("id-ID");
        return `${this._productName} (${this._sku}) x${this._quantity} @ Rp ${formattedPrice} = Rp ${formattedSubtotal}`;
    }
}
//# sourceMappingURL=OrderItem.js.map