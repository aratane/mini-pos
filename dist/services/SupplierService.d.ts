import { SupplierRepository } from "../repositories/SupplierRepository.js";
import { Supplier } from "../models/Supplier.js";
/**
 * Service layer untuk Supplier.
 * Business rules divalidasi di sini, BUKAN di repository.
 *
 * Repository bertanggung jawab: "bagaimana menyimpan/mengambil data?"
 * Service bertanggung jawab: "apakah operasi ini valid secara bisnis?"
 */
export declare class SupplierService {
    private supplierRepo;
    /**
     * Constructor Injection — repository diberikan dari luar.
     * Ini memudahkan testing (bisa inject mock repository).
     */
    constructor(supplierRepo: SupplierRepository);
    /**
     * Ambil semua supplier aktif.
     */
    getAll(): Supplier[];
    /**
     * Cari supplier berdasarkan ID.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    getById(id: number): Supplier;
    /**
     * Buat supplier baru dengan business validation:
     * - Nama minimal 3 karakter
     * - Kontak tidak boleh kosong
     * - Nama tidak boleh duplikat (hanya cek supplier aktif)
     */
    create(data: {
        name: string;
        contact: string;
        email?: string;
        address?: string;
    }): Supplier;
    /**
     * Update data supplier dengan partial validation:
     * - Jika name diubah, minimal 3 karakter
     * - Jika contact diubah, tidak boleh kosong
     */
    update(id: number, data: {
        name?: string;
        contact?: string;
        email?: string;
        address?: string;
    }): Supplier;
    /**
     * Hapus supplier (soft delete).
     * Validasi PO aktif dilakukan oleh repository.
     *
     * @throws NotFoundError jika supplier tidak ditemukan
     * @throws ValidationError jika supplier memiliki PO aktif
     */
    delete(id: number): void;
    /**
     * Cari supplier berdasarkan keyword (nama atau email).
     */
    search(keyword: string): Supplier[];
}
//# sourceMappingURL=SupplierService.d.ts.map