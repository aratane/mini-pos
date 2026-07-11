import { Supplier } from "../models/Supplier.js";
/**
 * Supplier Repository — akses data supplier melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export declare class SupplierRepository {
    private db;
    constructor();
    /**
     * Ambil semua supplier aktif.
     */
    findAll(): Supplier[];
    /**
     * Cari supplier berdasarkan ID.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    findById(id: number): Supplier;
    /**
     * Cari supplier berdasarkan nama (exact match).
     */
    findByName(name: string): Supplier | undefined;
    /**
     * Buat supplier baru.
     * @throws ValidationError jika nama supplier sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data: {
        name: string;
        contact: string;
        email?: string;
        address?: string;
    }): Supplier;
    /**
     * Update data supplier.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    update(id: number, data: {
        name?: string;
        contact?: string;
        email?: string;
        address?: string;
    }): Supplier;
    /**
     * Soft delete — set is_active = 0.
     * @throws NotFoundError jika supplier tidak ditemukan
     * @throws ValidationError jika supplier memiliki PO aktif
     */
    delete(id: number): void;
    /**
     * Cari supplier berdasarkan keyword (nama atau email).
     */
    search(keyword: string): Supplier[];
    /**
     * Mapping dari database row ke domain object Supplier.
     */
    private mapToSupplier;
}
//# sourceMappingURL=SupplierRepository.d.ts.map