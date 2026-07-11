import { Product } from "../models/Product.js";
import { DatabaseConnection } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";
/**
 * Product Repository — akses data produk melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export class ProductRepository {
    db;
    constructor() {
        this.db = DatabaseConnection.getInstance();
    }
    /**
     * Ambil semua produk aktif dengan pagination opsional.
     * Jika page dan limit diberikan, return halaman tertentu.
     */
    findAll(page, limit) {
        let query = "SELECT * FROM products WHERE is_active = 1 ORDER BY name";
        const params = [];
        if (page !== undefined && limit !== undefined) {
            const offset = (page - 1) * limit;
            query += " LIMIT ? OFFSET ?";
            params.push(limit, offset);
        }
        const rows = this.db.prepare(query).all(...params);
        return rows.map(row => this.mapToProduct(row));
    }
    /**
     * Ambil semua produk aktif beserta nama kategori (JOIN).
     */
    findAllWithCategory() {
        const rows = this.db
            .prepare(`SELECT p.*, c.name as category_name
                 FROM products p
                 JOIN categories c ON p.category_id = c.id
                 WHERE p.is_active = 1
                 ORDER BY p.name`)
            .all();
        return rows.map(row => ({
            product: this.mapToProduct(row),
            categoryName: row.category_name,
        }));
    }
    /**
     * Cari produk berdasarkan ID.
     * @throws NotFoundError jika produk tidak ditemukan
     */
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM products WHERE id = ?")
            .get(id);
        if (!row) {
            throw new NotFoundError(`Product dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToProduct(row);
    }
    /**
     * Cari produk berdasarkan SKU.
     */
    findBySku(sku) {
        const row = this.db
            .prepare("SELECT * FROM products WHERE sku = ?")
            .get(sku.toUpperCase());
        return row ? this.mapToProduct(row) : undefined;
    }
    /**
     * Buat produk baru.
     * @throws ValidationError jika SKU sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data) {
        try {
            const result = this.db
                .prepare(`INSERT INTO products (sku, name, category_id, price, stock, description)
                     VALUES (?, ?, ?, ?, ?, ?)`)
                .run(data.sku.toUpperCase(), data.name, data.categoryId, data.price, data.stock, data.description ?? "");
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            const msg = err.message ?? "";
            if (msg.includes("UNIQUE constraint failed")) {
                throw new ValidationError(`SKU "${data.sku}" sudah digunakan`);
            }
            if (msg.includes("FOREIGN KEY constraint failed")) {
                throw new ValidationError(`Category ID ${data.categoryId} tidak ditemukan`);
            }
            throw new DatabaseError("Gagal menyimpan produk", err);
        }
    }
    /**
     * Update data produk.
     * @throws NotFoundError jika produk tidak ditemukan
     */
    update(id, data) {
        // Pastikan produk ada
        this.findById(id);
        try {
            this.db
                .prepare(`UPDATE products SET
                        name = COALESCE(?, name),
                        price = COALESCE(?, price),
                        stock = COALESCE(?, stock),
                        category_id = COALESCE(?, category_id),
                        description = COALESCE(?, description),
                        updated_at = datetime('now')
                     WHERE id = ?`)
                .run(data.name ?? null, data.price ?? null, data.stock ?? null, data.categoryId ?? null, data.description ?? null, id);
            return this.findById(id);
        }
        catch (err) {
            throw new DatabaseError(`Gagal update produk ID ${id}`, err);
        }
    }
    /**
     * Soft delete — set is_active = 0.
     * @throws NotFoundError jika produk tidak ditemukan
     */
    delete(id) {
        this.findById(id); // Pastikan ada
        this.db
            .prepare("UPDATE products SET is_active = 0, updated_at = datetime('now') WHERE id = ?")
            .run(id);
    }
    /**
     * Search produk berdasarkan nama atau SKU.
     */
    search(keyword) {
        const pattern = `%${keyword}%`;
        const rows = this.db
            .prepare(`SELECT * FROM products
                 WHERE is_active = 1
                   AND (name LIKE ? OR sku LIKE ?)
                 ORDER BY name`)
            .all(pattern, pattern);
        return rows.map(row => this.mapToProduct(row));
    }
    /**
     * Ambil produk berdasarkan kategori.
     */
    findByCategory(categoryId) {
        const rows = this.db
            .prepare("SELECT * FROM products WHERE category_id = ? AND is_active = 1")
            .all(categoryId);
        return rows.map(row => this.mapToProduct(row));
    }
    /**
     * Ambil produk dengan stok rendah.
     */
    findLowStock(threshold = 5) {
        const rows = this.db
            .prepare("SELECT * FROM products WHERE stock < ? AND is_active = 1 ORDER BY stock")
            .all(threshold);
        return rows.map(row => this.mapToProduct(row));
    }
    /**
     * Update stok produk (increment/decrement).
     * @throws NotFoundError jika produk tidak ditemukan
     * @throws ValidationError jika stok akan menjadi negatif
     */
    updateStock(id, quantityChange) {
        const product = this.findById(id);
        const newStock = product.stock + quantityChange;
        if (newStock < 0) {
            throw new ValidationError(`Stok ${product.name} tidak cukup: tersedia ${product.stock}, diminta ${Math.abs(quantityChange)}`);
        }
        this.db
            .prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?")
            .run(newStock, id);
    }
    /**
     * Mapping dari database row ke domain object Product.
     */
    mapToProduct(row) {
        const product = new Product(row.id, row.sku, row.name, row.price, row.stock, row.category_id, row.description ?? "");
        if (row.is_active === 0) {
            product.deactivate();
        }
        return product;
    }
}
//# sourceMappingURL=ProductRepository.js.map