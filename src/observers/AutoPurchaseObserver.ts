import type { StockObserver } from "../interfaces/StockObserver.js";
import type { Product } from "../models/Product.js";
import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";

const MIN_STOCK_THRESHOLD = 5;
const DEFAULT_REORDER_QTY = 10;

/**
 * AutoPurchaseObserver — Observer #2.
 * Secara otomatis membuat draft Purchase Order ketika stok produk di bawah threshold.
 * Tidak akan membuat PO duplikat jika sudah ada draft/ordered PO untuk produk yang sama.
 */
export class AutoPurchaseObserver implements StockObserver {
    constructor(
        private poRepo: PurchaseOrderRepository,
        private defaultSupplierId: number
    ) {}

    notify(
        product: Product,
        _oldStock: number,
        newStock: number,
        _movementType: "IN" | "OUT" | "ADJUSTMENT"
    ): void {
        if (newStock >= MIN_STOCK_THRESHOLD) return;

        // Cek apakah sudah ada draft/ordered PO untuk produk ini
        const existingDrafts = this.poRepo.findDraftPOsByProductId(product.id);
        if (existingDrafts.length > 0) return;

        // Buat draft PO untuk produk ini
        this.poRepo.create({
            supplierId: this.defaultSupplierId,
            items: [
                {
                    productId: product.id,
                    productName: product.name,
                    quantity: DEFAULT_REORDER_QTY,
                    unitPrice: product.price,
                },
            ],
            notes: `Auto-draft: stok ${product.name} menipis (${newStock})`,
            createdBy: 1,
        });
    }
}
