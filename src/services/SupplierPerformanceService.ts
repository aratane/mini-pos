import { SupplierRepository } from "../repositories/SupplierRepository.js";
import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";
import { NotFoundError } from "../errors/AppError.js";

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
export class SupplierPerformanceService {
    constructor(
        private supplierRepo: SupplierRepository,
        private poRepo: PurchaseOrderRepository
    ) {}

    /**
     * Hitung performa untuk semua supplier aktif.
     * Per supplier: total PO (non-CANCELLED), total spend (RECEIVED),
     * rata-rata lead time dalam hari (RECEIVED dengan tanggal).
     */
    getPerformance(): SupplierPerformance[] {
        const suppliers = this.supplierRepo.findAll();
        const allPOs = this.poRepo.findAll();

        return suppliers.map(supplier => {
            const supplierPOs = allPOs.filter(
                po => po.supplierId === supplier.id && po.status !== "CANCELLED"
            );

            const receivedPOs = supplierPOs.filter(po => po.status === "RECEIVED");

            const totalSpend = receivedPOs.reduce(
                (sum, po) => sum + po.totalAmount,
                0
            );

            // Hitung lead time untuk PO RECEIVED yang memiliki orderedAt dan receivedAt
            const leadTimes = receivedPOs
                .filter(po => po.orderedAt !== null && po.receivedAt !== null)
                .map(po => {
                    const ordered = po.orderedAt!;
                    const received = po.receivedAt!;
                    return Math.round(
                        (received.getTime() - ordered.getTime()) /
                            (1000 * 60 * 60 * 24)
                    );
                });

            const avgLeadTimeDays =
                leadTimes.length > 0
                    ? Math.round(
                          leadTimes.reduce((sum, d) => sum + d, 0) /
                              leadTimes.length
                      )
                    : 0;

            return {
                supplierId: supplier.id,
                supplierName: supplier.name,
                totalPOs: supplierPOs.length,
                totalSpend,
                avgLeadTimeDays,
            };
        });
    }

    /**
     * Cari performa supplier berdasarkan ID.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    getPerformanceById(supplierId: number): SupplierPerformance {
        const all = this.getPerformance();
        const found = all.find(p => p.supplierId === supplierId);
        if (!found) {
            throw new NotFoundError(
                `Supplier dengan ID ${supplierId} tidak ditemukan`
            );
        }
        return found;
    }

    /**
     * Ambil N supplier terbaik berdasarkan total spend (descending).
     */
    getTopSuppliers(limit: number = 5): SupplierPerformance[] {
        return this.getPerformance()
            .sort((a, b) => b.totalSpend - a.totalSpend)
            .slice(0, limit);
    }
}
