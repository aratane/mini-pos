import { StockMovement } from "../models/StockMovement.js";
interface CreateStockMovementData {
    productId: number;
    productName: string;
    movementType: string;
    quantity: number;
    reason: string;
    referenceId?: number;
    referenceType: string;
    createdBy: number;
    stockBefore: number;
    stockAfter: number;
}
/**
 * StockMovement Repository — audit trail stok yang immutable.
 * Semua catatan pergerakan stok bersifat read-only setelah dibuat.
 */
export declare class StockMovementRepository {
    private db;
    constructor();
    /**
     * Ambil semua pergerakan stok, diurutkan dari yang terbaru.
     */
    findAll(): StockMovement[];
    /**
     * Cari pergerakan stok berdasarkan ID.
     * @throws NotFoundError jika tidak ditemukan
     */
    findById(id: number): StockMovement;
    /**
     * Cari pergerakan stok berdasarkan produk.
     */
    findByProductId(productId: number): StockMovement[];
    /**
     * Cari pergerakan stok berdasarkan tipe (IN / OUT / ADJUSTMENT).
     */
    findByType(type: string): StockMovement[];
    /**
     * Cari pergerakan stok dalam rentang tanggal.
     */
    findByDateRange(from: string, to: string): StockMovement[];
    /**
     * Catat satu pergerakan stok baru.
     * @throws ValidationError jika ADJUSTMENT tanpa alasan
     */
    create(data: CreateStockMovementData): StockMovement;
    /**
     * Catat banyak pergerakan stok secara atomik.
     * Semua insert berhasil atau tidak sama sekali.
     */
    createBatch(movements: CreateStockMovementData[]): StockMovement[];
}
export {};
//# sourceMappingURL=StockMovementRepository.d.ts.map