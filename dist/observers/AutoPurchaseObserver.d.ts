import type { StockObserver } from "../interfaces/StockObserver.js";
import type { Product } from "../models/Product.js";
import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";
/**
 * AutoPurchaseObserver — Observer #2.
 * Secara otomatis membuat draft Purchase Order ketika stok produk di bawah threshold.
 * Tidak akan membuat PO duplikat jika sudah ada draft/ordered PO untuk produk yang sama.
 */
export declare class AutoPurchaseObserver implements StockObserver {
    private poRepo;
    private defaultSupplierId;
    constructor(poRepo: PurchaseOrderRepository, defaultSupplierId: number);
    notify(product: Product, _oldStock: number, newStock: number, _movementType: "IN" | "OUT" | "ADJUSTMENT"): void;
}
//# sourceMappingURL=AutoPurchaseObserver.d.ts.map