import { Product } from "./Product.js";
export class CartItem {
    _product;
    _quantity;
    constructor(product, quantity) {
        if (!(product instanceof Product)) {
            throw new Error("Product harus instance dari class Product");
        }
        if (!product.isActive) {
            throw new Error("Product tidak aktif");
        }
        if (quantity <= 0) {
            throw new Error("Quantity harus lebih dari 0");
        }
        if (quantity > product.stock) {
            throw new Error(`Stock tidak cukup. Tersedia: ${product.stock}`);
        }
        this._product = product;
        this._quantity = quantity;
    }
    get product() {
        return this._product;
    }
    get quantity() {
        return this._quantity;
    }
    get subtotal() {
        return this._product.price * this._quantity;
    }
    updateQuantity(newQty) {
        if (newQty <= 0) {
            throw new Error("Quantity harus lebih dari 0");
        }
        if (newQty > this._product.stock) {
            throw new Error(`Stock tidak cukup. Tersedia: ${this._product.stock}`);
        }
        this._quantity = newQty;
    }
    toString() {
        const productName = this._product.name;
        const formattedSubtotal = this.subtotal.toLocaleString("id-ID");
        return `${productName} x${this._quantity} = Rp ${formattedSubtotal}`;
    }
}
//# sourceMappingURL=CartItem.js.map