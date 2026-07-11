import type { StockObserver } from "../interfaces/StockObserver.js";
import type { Product } from "../models/Product.js";

/**
 * LowStockAlertObserver — Observer #1.
 * Memperingatkan ketika stok produk berada di bawah threshold.
 */
export class LowStockAlertObserver implements StockObserver {
    private threshold: number;

    constructor(threshold: number = 5) {
        this.threshold = threshold;
    }

    notify(
        product: Product,
        _oldStock: number,
        newStock: number,
        _movementType: "IN" | "OUT" | "ADJUSTMENT"
    ): void {
        if (newStock < this.threshold) {
            const msg = `[LOW STOCK] Produk "${product.name}" (SKU: ${product.sku}) stok tersisa ${newStock}. Segera lakukan pemesanan!`;
            console.warn(msg);
        }
    }
}
