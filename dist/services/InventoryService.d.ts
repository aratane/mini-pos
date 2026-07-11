import type { StockObserver } from "../interfaces/StockObserver.js";
import { StockMovement } from "../models/StockMovement.js";
import { ProductRepository } from "../repositories/ProductRepository.js";
import { StockMovementRepository } from "../repositories/StockMovementRepository.js";
import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";
/**
 * InventoryService — Subject dalam Observer pattern.
 * Mengelola stok produk dan memberitahu observer setiap kali terjadi perubahan stok.
 */
export declare class InventoryService {
    private productRepo;
    private stockMovementRepo;
    private poRepo;
    private observers;
    constructor(productRepo: ProductRepository, stockMovementRepo: StockMovementRepository, poRepo: PurchaseOrderRepository);
    /**
     * Daftarkan observer untuk menerima notifikasi perubahan stok.
     */
    subscribe(observer: StockObserver): void;
    /**
     * Hapus observer dari daftar notifikasi.
     */
    unsubscribe(observer: StockObserver): void;
    /**
     * Kirim notifikasi ke semua observer terdaftar.
     */
    private notifyObservers;
    /**
     * Catat pergerakan stok, update stok produk, lalu notifikasi observer.
     *
     * @param data - Detail pergerakan stok
     * @returns StockMovement yang baru dibuat
     * @throws ValidationError jika stok akan menjadi negatif
     */
    recordMovement(data: {
        productId: number;
        productName: string;
        movementType: "IN" | "OUT" | "ADJUSTMENT";
        quantity: number;
        reason: string;
        referenceId?: number;
        referenceType: "PURCHASE" | "SALE" | "ADJUSTMENT";
        createdBy: number;
    }): StockMovement;
    /**
     * Penyesuaian stok manual ( bisa positif untuk menambah, negatif untuk mengurangi ).
     *
     * @param productId - ID produk
     * @param quantity - Jumlah penyesuaian (positif = tambah, negatif = kurangi)
     * @param reason - Alasan penyesuaian (wajib)
     * @param userId - ID user yang melakukan penyesuaian
     * @returns StockMovement yang baru dibuat
     * @throws ValidationError jika alasan kosong atau stok akan negatif
     */
    adjustStock(productId: number, quantity: number, reason: string, userId: number): StockMovement;
}
//# sourceMappingURL=InventoryService.d.ts.map