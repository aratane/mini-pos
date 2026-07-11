import { Product } from "../models/Product.js";
export interface ProductWithCategory {
    product: Product;
    categoryName: string;
}
/**
 * Product Repository — akses data produk melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export declare class ProductRepository {
    private db;
    constructor();
    /**
     * Ambil semua produk aktif dengan pagination opsional.
     * Jika page dan limit diberikan, return halaman tertentu.
     */
    findAll(page?: number, limit?: number): Product[];
    /**
     * Ambil semua produk aktif beserta nama kategori (JOIN).
     */
    findAllWithCategory(): ProductWithCategory[];
    /**
     * Cari produk berdasarkan ID.
     * @throws NotFoundError jika produk tidak ditemukan
     */
    findById(id: number): Product;
    /**
     * Cari produk berdasarkan SKU.
     */
    findBySku(sku: string): Product | undefined;
    /**
     * Buat produk baru.
     * @throws ValidationError jika SKU sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data: {
        sku: string;
        name: string;
        categoryId: number;
        price: number;
        stock: number;
        description?: string;
    }): Product;
    /**
     * Update data produk.
     * @throws NotFoundError jika produk tidak ditemukan
     */
    update(id: number, data: {
        name?: string;
        price?: number;
        stock?: number;
        categoryId?: number;
        description?: string;
    }): Product;
    /**
     * Soft delete — set is_active = 0.
     * @throws NotFoundError jika produk tidak ditemukan
     */
    delete(id: number): void;
    /**
     * Search produk berdasarkan nama atau SKU.
     */
    search(keyword: string): Product[];
    /**
     * Ambil produk berdasarkan kategori.
     */
    findByCategory(categoryId: number): Product[];
    /**
     * Ambil produk dengan stok rendah.
     */
    findLowStock(threshold?: number): Product[];
    /**
     * Update stok produk (increment/decrement).
     * @throws NotFoundError jika produk tidak ditemukan
     * @throws ValidationError jika stok akan menjadi negatif
     */
    updateStock(id: number, quantityChange: number): void;
    /**
     * Mapping dari database row ke domain object Product.
     */
    private mapToProduct;
}
//# sourceMappingURL=ProductRepository.d.ts.map