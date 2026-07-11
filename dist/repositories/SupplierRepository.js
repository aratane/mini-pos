import { Supplier } from "../models/Supplier.js";
import { DatabaseConnection } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";
/**
 * Supplier Repository — akses data supplier melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export class SupplierRepository {
    db;
    constructor() {
        this.db = DatabaseConnection.getInstance();
    }
    /**
     * Ambil semua supplier aktif.
     */
    findAll() {
        const rows = this.db
            .prepare("SELECT * FROM suppliers WHERE is_active = 1 ORDER BY name")
            .all();
        return rows.map(row => this.mapToSupplier(row));
    }
    /**
     * Cari supplier berdasarkan ID.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM suppliers WHERE id = ?")
            .get(id);
        if (!row) {
            throw new NotFoundError(`Supplier dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToSupplier(row);
    }
    /**
     * Cari supplier berdasarkan nama (exact match).
     */
    findByName(name) {
        const row = this.db
            .prepare("SELECT * FROM suppliers WHERE name = ?")
            .get(name.trim());
        return row ? this.mapToSupplier(row) : undefined;
    }
    /**
     * Buat supplier baru.
     * @throws ValidationError jika nama supplier sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data) {
        // Cek duplikasi nama
        const existing = this.db
            .prepare("SELECT id FROM suppliers WHERE name = ?")
            .get(data.name.trim());
        if (existing) {
            throw new ValidationError(`Supplier "${data.name.trim()}" sudah ada`);
        }
        try {
            const result = this.db
                .prepare("INSERT INTO suppliers (name, contact, email, address) VALUES (?, ?, ?, ?)")
                .run(data.name.trim(), data.contact.trim(), (data.email ?? "").trim(), (data.address ?? "").trim());
            return this.findById(result.lastInsertRowid);
        }
        catch (err) {
            throw new DatabaseError("Gagal menyimpan supplier", err);
        }
    }
    /**
     * Update data supplier.
     * @throws NotFoundError jika supplier tidak ditemukan
     */
    update(id, data) {
        this.findById(id); // Pastikan ada
        // Cek duplikasi nama jika name diubah
        if (data.name !== undefined) {
            const existing = this.db
                .prepare("SELECT id FROM suppliers WHERE name = ? AND id != ?")
                .get(data.name.trim(), id);
            if (existing) {
                throw new ValidationError(`Supplier "${data.name.trim()}" sudah ada`);
            }
        }
        try {
            this.db
                .prepare(`UPDATE suppliers SET
                        name = COALESCE(?, name),
                        contact = COALESCE(?, contact),
                        email = COALESCE(?, email),
                        address = COALESCE(?, address)
                     WHERE id = ?`)
                .run(data.name?.trim() ?? null, data.contact?.trim() ?? null, data.email?.trim() ?? null, data.address?.trim() ?? null, id);
            return this.findById(id);
        }
        catch (err) {
            throw new DatabaseError(`Gagal update supplier ID ${id}`, err);
        }
    }
    /**
     * Soft delete — set is_active = 0.
     * @throws NotFoundError jika supplier tidak ditemukan
     * @throws ValidationError jika supplier memiliki PO aktif
     */
    delete(id) {
        this.findById(id); // Pastikan ada
        // Cek apakah masih ada PO aktif (DRAFT / ORDERED) untuk supplier ini
        const poCount = this.db
            .prepare("SELECT COUNT(*) as cnt FROM purchase_orders WHERE supplier_id = ? AND status IN ('DRAFT', 'ORDERED')")
            .get(id);
        if (poCount.cnt > 0) {
            throw new ValidationError(`Supplier memiliki ${poCount.cnt} PO aktif, tidak bisa dihapus`);
        }
        this.db
            .prepare("UPDATE suppliers SET is_active = 0 WHERE id = ?")
            .run(id);
    }
    /**
     * Cari supplier berdasarkan keyword (nama atau email).
     */
    search(keyword) {
        const pattern = `%${keyword}%`;
        const rows = this.db
            .prepare(`SELECT * FROM suppliers
                 WHERE is_active = 1
                   AND (name LIKE ? OR email LIKE ?)
                 ORDER BY name`)
            .all(pattern, pattern);
        return rows.map(row => this.mapToSupplier(row));
    }
    /**
     * Mapping dari database row ke domain object Supplier.
     */
    mapToSupplier(row) {
        return Supplier.fromRow(row);
    }
}
//# sourceMappingURL=SupplierRepository.js.map