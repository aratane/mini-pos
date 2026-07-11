import { Category } from "../models/Category.js";
import { DatabaseConnection } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";
/**
 * Category Repository — akses data kategori melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export class CategoryRepository {
    db;
    constructor() {
        this.db = DatabaseConnection.getInstance();
    }
    /**
     * Ambil semua kategori.
     */
    findAll() {
        const rows = this.db
            .prepare("SELECT * FROM categories ORDER BY name")
            .all();
        return rows.map(row => this.mapToCategory(row));
    }
    /**
     * Cari kategori berdasarkan ID.
     * @throws NotFoundError jika kategori tidak ditemukan
     */
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM categories WHERE id = ?")
            .get(id);
        if (!row) {
            throw new NotFoundError(`Kategori dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToCategory(row);
    }
    /**
     * Buat kategori baru.
     * @throws ValidationError jika nama kategori sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data) {
        // Cek duplikasi nama
        const existing = this.db
            .prepare("SELECT id FROM categories WHERE name = ?")
            .get(data.name.trim());
        if (existing) {
            throw new ValidationError(`Kategori "${data.name.trim()}" sudah ada`);
        }
        try {
            const result = this.db
                .prepare("INSERT INTO categories (name, description) VALUES (?, ?)")
                .run(data.name.trim(), data.description?.trim() ?? "");
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            throw new DatabaseError("Gagal menyimpan kategori", err);
        }
    }
    /**
     * Update data kategori.
     * @throws NotFoundError jika kategori tidak ditemukan
     */
    update(id, data) {
        this.findById(id); // Pastikan ada
        // Cek duplikasi nama jika name diubah
        if (data.name !== undefined) {
            const existing = this.db
                .prepare("SELECT id FROM categories WHERE name = ? AND id != ?")
                .get(data.name.trim(), id);
            if (existing) {
                throw new ValidationError(`Kategori "${data.name.trim()}" sudah ada`);
            }
        }
        try {
            this.db
                .prepare(`UPDATE categories SET
                        name = COALESCE(?, name),
                        description = COALESCE(?, description)
                     WHERE id = ?`)
                .run(data.name?.trim() ?? null, data.description?.trim() ?? null, id);
            return this.findById(id);
        }
        catch (err) {
            throw new DatabaseError(`Gagal update kategori ID ${id}`, err);
        }
    }
    /**
     * Hapus kategori.
     * @throws NotFoundError jika kategori tidak ditemukan
     * @throws ValidationError jika masih ada produk dalam kategori ini
     */
    delete(id) {
        this.findById(id); // Pastikan ada
        // Cek apakah masih ada produk aktif dalam kategori ini
        const productCount = this.db
            .prepare("SELECT COUNT(*) as count FROM products WHERE category_id = ? AND is_active = 1")
            .get(id);
        if (productCount.count > 0) {
            throw new ValidationError(`Tidak dapat menghapus kategori: masih ada ${productCount.count} produk aktif di dalamnya`);
        }
        this.db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    }
    /**
     * Mapping dari database row ke domain object Category.
     */
    mapToCategory(row) {
        return new Category(row.id, row.name, row.description ?? "");
    }
}
//# sourceMappingURL=CategoryRepository.js.map