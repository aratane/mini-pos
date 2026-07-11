export class OrderItem {
    private _productId: number;
    private _productName: string;
    private _sku: string;
    private _quantity: number;
    private _unitPrice: number;
    private _subtotal: number;

    constructor(
        productId: number,
        productName: string,
        sku: string,
        quantity: number,
        unitPrice: number
    ) {
        if (productId <= 0) throw new Error("Product ID harus lebih dari 0");
        if (quantity <= 0) throw new Error("Quantity harus lebih dari 0");
        if (unitPrice <= 0) throw new Error("Unit price harus lebih dari 0");

        this._productId = productId;
        this._productName = productName;
        this._sku = sku;
        this._quantity = quantity;
        this._unitPrice = unitPrice;
        this._subtotal = quantity * unitPrice;
    }

    get productId(): number { return this._productId; }
    get productName(): string { return this._productName; }
    get sku(): string { return this._sku; }
    get quantity(): number { return this._quantity; }
    get unitPrice(): number { return this._unitPrice; }
    get subtotal(): number { return this._subtotal; }

    toString(): string {
        const formattedPrice = this._unitPrice.toLocaleString("id-ID");
        const formattedSubtotal = this._subtotal.toLocaleString("id-ID");
        return `${this._productName} (${this._sku}) x${this._quantity} @ Rp ${formattedPrice} = Rp ${formattedSubtotal}`;
    }
}