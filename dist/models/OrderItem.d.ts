export declare class OrderItem {
    private _productId;
    private _productName;
    private _sku;
    private _quantity;
    private _unitPrice;
    private _subtotal;
    constructor(productId: number, productName: string, sku: string, quantity: number, unitPrice: number);
    get productId(): number;
    get productName(): string;
    get sku(): string;
    get quantity(): number;
    get unitPrice(): number;
    get subtotal(): number;
    toString(): string;
}
//# sourceMappingURL=OrderItem.d.ts.map