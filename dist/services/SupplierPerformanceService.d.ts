import { SupplierRepository } from "../repositories/SupplierRepository.js";
import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";
export interface SupplierPerformance {
    supplierId: number;
    supplierName: string;
    totalPOs: number;
    totalSpend: number;
    avgLeadTimeDays: number;
}
/**
 * Service untuk menghitung metrik performa supplier berdasarkan
 * data Purchase Order.
 *
 * Menggunakan collection operations (filter/reduce/map) —
 * tidak ada manual for/while loops.
 */
export declare class SupplierPerformanceService {
    private supplierRepo;
    private poRepo;
    constructor(supplierRepo: SupplierRepository, poRepo: PurchaseOrderRepository);
    /**
     * Hitung performa untuk semua supplier aktif.
     * Per supplier: total PO (non-CANCELLED), total spend (RECEIVED),
     * rata-rata lead time dalam hari (RECEIVED dengan tanggal).
     */
    getPerformance(): SupplierPerformance[];
    /**
     * Cari performa supplier berdasarkan ID.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    getPerformanceById(supplierId: number): SupplierPerformance;
    /**
     * Ambil N supplier terbaik berdasarkan total spend (descending).
     */
    getTopSuppliers(limit?: number): SupplierPerformance[];
}
//# sourceMappingURL=SupplierPerformanceService.d.ts.map