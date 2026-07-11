/**
 * LowStockAlertObserver — Observer #1.
 * Memperingatkan ketika stok produk berada di bawah threshold.
 */
export class LowStockAlertObserver {
    threshold;
    constructor(threshold = 5) {
        this.threshold = threshold;
    }
    notify(product, _oldStock, newStock, _movementType) {
        if (newStock < this.threshold) {
            const msg = `[LOW STOCK] Produk "${product.name}" (SKU: ${product.sku}) stok tersisa ${newStock}. Segera lakukan pemesanan!`;
            console.warn(msg);
        }
    }
}
//# sourceMappingURL=LowStockAlertObserver.js.map