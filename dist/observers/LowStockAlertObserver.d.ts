import type { StockObserver } from "../interfaces/StockObserver.js";
import type { Product } from "../models/Product.js";
/**
 * LowStockAlertObserver — Observer #1.
 * Memperingatkan ketika stok produk berada di bawah threshold.
 */
export declare class LowStockAlertObserver implements StockObserver {
    private threshold;
    constructor(threshold?: number);
    notify(product: Product, _oldStock: number, newStock: number, _movementType: "IN" | "OUT" | "ADJUSTMENT"): void;
}
//# sourceMappingURL=LowStockAlertObserver.d.ts.map