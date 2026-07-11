import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";
const MIN_STOCK_THRESHOLD = 5;
const DEFAULT_REORDER_QTY = 10;
/**
 * AutoPurchaseObserver — Observer #2.
 * Secara otomatis membuat draft Purchase Order ketika stok produk di bawah threshold.
 * Tidak akan membuat PO duplikat jika sudah ada draft/ordered PO untuk produk yang sama.
 */
export class AutoPurchaseObserver {
    poRepo;
    defaultSupplierId;
    constructor(poRepo, defaultSupplierId) {
        this.poRepo = poRepo;
        this.defaultSupplierId = defaultSupplierId;
    }
    notify(product, _oldStock, newStock, _movementType) {
        if (newStock >= MIN_STOCK_THRESHOLD)
            return;
        // Cek apakah sudah ada draft/ordered PO untuk produk ini
        const existingDrafts = this.poRepo.findDraftPOsByProductId(product.id);
        if (existingDrafts.length > 0)
            return;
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
//# sourceMappingURL=AutoPurchaseObserver.js.map