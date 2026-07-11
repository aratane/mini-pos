import type { Product } from "../models/Product.js";
export interface StockObserver {
    /**
     * Dipanggil ketika stok produk berubah.
     * @param product - Produk yang stoknya berubah
     * @param oldStock - Stok sebelum perubahan
     * @param newStock - Stok setelah perubahan
     * @param movementType - Tipe pergerakan (IN/OUT/ADJUSTMENT)
     */
    notify(product: Product, oldStock: number, newStock: number, movementType: "IN" | "OUT" | "ADJUSTMENT"): void;
}
//# sourceMappingURL=StockObserver.d.ts.map