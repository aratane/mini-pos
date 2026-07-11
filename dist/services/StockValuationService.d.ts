import { ProductRepository } from "../repositories/ProductRepository.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";
export interface CategoryValuation {
    categoryId: number;
    categoryName: string;
    totalValue: number;
    productCount: number;
}
export interface ProductValuation {
    productId: number;
    sku: string;
    productName: string;
    categoryName: string;
    stock: number;
    unitPrice: number;
    totalValue: number;
}
/**
 * StockValuationService — menghitung total nilai inventaris
 * menggunakan collection operations (filter/reduce/map).
 *
 * Bergantung pada ProductRepository dan CategoryRepository
 * untuk mengambil data yang diperlukan.
 */
export declare class StockValuationService {
    private productRepo;
    private categoryRepo;
    constructor(productRepo: ProductRepository, categoryRepo: CategoryRepository);
    /**
     * Total nilai inventaris dari semua produk aktif yang memiliki stok.
     */
    getValuation(): number;
    /**
     * Breakdown nilai inventaris per kategori, diurutkan
     * dari nilai tertinggi ke terendah.
     */
    getValuationByCategory(): CategoryValuation[];
    /**
     * Per-produk breakdown nilai inventaris (hanya produk dengan stok > 0),
     * termasuk nama kategori, diurutkan dari nilai tertinggi ke terendah.
     */
    getDetailedValuation(): ProductValuation[];
}
//# sourceMappingURL=StockValuationService.d.ts.map