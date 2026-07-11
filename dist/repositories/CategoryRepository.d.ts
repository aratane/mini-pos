import { Category } from "../models/Category.js";
/**
 * Category Repository — akses data kategori melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export declare class CategoryRepository {
    private db;
    constructor();
    /**
     * Ambil semua kategori.
     */
    findAll(): Category[];
    /**
     * Cari kategori berdasarkan ID.
     * @throws NotFoundError jika kategori tidak ditemukan
     */
    findById(id: number): Category;
    /**
     * Buat kategori baru.
     * @throws ValidationError jika nama kategori sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data: {
        name: string;
        description?: string;
    }): Category;
    /**
     * Update data kategori.
     * @throws NotFoundError jika kategori tidak ditemukan
     */
    update(id: number, data: {
        name?: string;
        description?: string;
    }): Category;
    /**
     * Hapus kategori.
     * @throws NotFoundError jika kategori tidak ditemukan
     * @throws ValidationError jika masih ada produk dalam kategori ini
     */
    delete(id: number): void;
    /**
     * Mapping dari database row ke domain object Category.
     */
    private mapToCategory;
}
//# sourceMappingURL=CategoryRepository.d.ts.map