import { PurchaseOrder, type POStatus } from "../models/PurchaseOrder.js";
interface CreatePOInput {
    supplierId: number;
    items: Array<{
        productId: number;
        productName: string;
        quantity: number;
        unitPrice: number;
    }>;
    notes?: string;
    createdBy: number;
}
/**
 * Purchase Order Repository — akses data PO melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export declare class PurchaseOrderRepository {
    private db;
    constructor();
    /**
     * Ambil semua purchase order dengan informasi supplier.
     */
    findAll(): PurchaseOrder[];
    /**
     * Cari purchase order berdasarkan ID.
     * @throws NotFoundError jika PO tidak ditemukan
     */
    findById(id: number): PurchaseOrder;
    /**
     * Cari purchase order berdasarkan supplier.
     */
    findBySupplierId(supplierId: number): PurchaseOrder[];
    /**
     * Cari purchase order berdasarkan status.
     */
    findByStatus(status: POStatus): PurchaseOrder[];
    /**
     * Buat purchase order baru beserta items.
     * Menggunakan database transaction untuk atomicity.
     * @throws ValidationError jika items kosong
     * @throws DatabaseError jika operasi database gagal
     */
    create(po: CreatePOInput): PurchaseOrder;
    /**
     * Update status purchase order.
     * Validasi state transition menggunakan model PurchaseOrder.
     * @throws ValidationError jika transisi status tidak valid
     */
    updateStatus(id: number, status: POStatus, userId?: number): PurchaseOrder;
    /**
     * Terima purchase order — atomically update PO status, update stok produk,
     * dan buat catatan stock movement.
     * @throws ValidationError jika PO tidak berstatus ORDERED
     * @throws DatabaseError jika operasi database gagal
     */
    receiveItems(id: number, receivedBy: number): PurchaseOrder;
    /**
     * Cari purchase order berstatus DRAFT atau ORDERED yang mengandung product tertentu.
     * Digunakan oleh AutoPurchaseObserver untuk mengecek draft yang sudah ada.
     */
    findDraftPOsByProductId(productId: number): PurchaseOrder[];
    /**
     * Ambil semua item untuk suatu PO.
     */
    private findItemsByPOId;
    /**
     * Mapping dari database row + items ke domain object PurchaseOrder.
     */
    private mapToPurchaseOrder;
    /**
     * Generate kode PO unik: PO-{YYYYMMDD}-{XXXX}
     * Memastikan tidak ada duplikasi dengan mengecek database.
     */
    private generatePOCode;
}
export {};
//# sourceMappingURL=PurchaseOrderRepository.d.ts.map