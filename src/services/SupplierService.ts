import { SupplierRepository } from "../repositories/SupplierRepository.js";
import { Supplier } from "../models/Supplier.js";
import { ValidationError, NotFoundError } from "../errors/AppError.js";

/**
 * Service layer untuk Supplier.
 * Business rules divalidasi di sini, BUKAN di repository.
 *
 * Repository bertanggung jawab: "bagaimana menyimpan/mengambil data?"
 * Service bertanggung jawab: "apakah operasi ini valid secara bisnis?"
 */
export class SupplierService {
    /**
     * Constructor Injection — repository diberikan dari luar.
     * Ini memudahkan testing (bisa inject mock repository).
     */
    constructor(private supplierRepo: SupplierRepository) {}

    /**
     * Ambil semua supplier aktif.
     */
    getAll(): Supplier[] {
        return this.supplierRepo.findAll();
    }

    /**
     * Cari supplier berdasarkan ID.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    getById(id: number): Supplier {
        return this.supplierRepo.findById(id);
    }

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
    }): Supplier {
        // Business validation #1: Nama minimal 3 karakter
        if (!data.name || data.name.trim().length < 3) {
            throw new ValidationError("Nama supplier minimal 3 karakter");
        }

        // Business validation #2: Kontak tidak boleh kosong
        if (!data.contact || data.contact.trim().length === 0) {
            throw new ValidationError("Kontak supplier tidak boleh kosong");
        }

        // Business validation #3: Cek duplikasi nama (hanya supplier aktif)
        const existing = this.supplierRepo.findByName(data.name.trim());
        if (existing && existing.isActive) {
            throw new ValidationError(
                `Supplier dengan nama "${data.name.trim()}" sudah ada`
            );
        }

        return this.supplierRepo.create(data);
    }

    /**
     * Update data supplier dengan partial validation:
     * - Jika name diubah, minimal 3 karakter
     * - Jika contact diubah, tidak boleh kosong
     */
    update(
        id: number,
        data: {
            name?: string;
            contact?: string;
            email?: string;
            address?: string;
        }
    ): Supplier {
        // Validasi field yang diubah
        if (data.name !== undefined && data.name.trim().length < 3) {
            throw new ValidationError("Nama supplier minimal 3 karakter");
        }
        if (data.contact !== undefined && data.contact.trim().length === 0) {
            throw new ValidationError("Kontak supplier tidak boleh kosong");
        }

        return this.supplierRepo.update(id, data);
    }

    /**
     * Hapus supplier (soft delete).
     * Validasi PO aktif dilakukan oleh repository.
     *
     * @throws NotFoundError jika supplier tidak ditemukan
     * @throws ValidationError jika supplier memiliki PO aktif
     */
    delete(id: number): void {
        this.supplierRepo.delete(id);
    }

    /**
     * Cari supplier berdasarkan keyword (nama atau email).
     */
    search(keyword: string): Supplier[] {
        if (!keyword || keyword.trim().length === 0) {
            return this.supplierRepo.findAll();
        }
        return this.supplierRepo.search(keyword.trim());
    }
}
