import { Product } from "./Product.js";

export class CartItem {
    private _product: Product;
    private _quantity: number;

    constructor(product: Product, quantity: number) {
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

    get product(): Product {
        return this._product;
    }

    get quantity(): number {
        return this._quantity;
    }

    get subtotal(): number {
        return this._product.price * this._quantity;
    }

    updateQuantity(newQty: number): void {
        if (newQty <= 0) {
            throw new Error("Quantity harus lebih dari 0");
        }

        if (newQty > this._product.stock) {
            throw new Error(`Stock tidak cukup. Tersedia: ${this._product.stock}`);
        }

        this._quantity = newQty;
    }

    toString(): string {
        const productName = this._product.name;
        const formattedSubtotal = this.subtotal.toLocaleString("id-ID");
        return `${productName} x${this._quantity} = Rp ${formattedSubtotal}`;
    }
}