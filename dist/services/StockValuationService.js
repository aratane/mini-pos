import { ProductRepository } from "../repositories/ProductRepository.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";
/**
 * StockValuationService — menghitung total nilai inventaris
 * menggunakan collection operations (filter/reduce/map).
 *
 * Bergantung pada ProductRepository dan CategoryRepository
 * untuk mengambil data yang diperlukan.
 */
export class StockValuationService {
    productRepo;
    categoryRepo;
    constructor(productRepo, categoryRepo) {
        this.productRepo = productRepo;
        this.categoryRepo = categoryRepo;
    }
    /**
     * Total nilai inventaris dari semua produk aktif yang memiliki stok.
     */
    getValuation() {
        const products = this.productRepo.findAll();
        return products
            .filter(p => p.stock > 0)
            .reduce((total, p) => total + p.price * p.stock, 0);
    }
    /**
     * Breakdown nilai inventaris per kategori, diurutkan
     * dari nilai tertinggi ke terendah.
     */
    getValuationByCategory() {
        const products = this.productRepo.findAll();
        const categories = this.categoryRepo.findAll();
        return categories
            .map(cat => {
            const catProducts = products.filter(p => p.categoryId === cat.id);
            const totalValue = catProducts.reduce((sum, p) => sum + p.price * p.stock, 0);
            return {
                categoryId: cat.id,
                categoryName: cat.name,
                totalValue,
                productCount: catProducts.length,
            };
        })
            .sort((a, b) => b.totalValue - a.totalValue);
    }
    /**
     * Per-produk breakdown nilai inventaris (hanya produk dengan stok > 0),
     * termasuk nama kategori, diurutkan dari nilai tertinggi ke terendah.
     */
    getDetailedValuation() {
        const products = this.productRepo.findAll();
        const categories = this.categoryRepo.findAll();
        const catMap = new Map(categories.map(c => [c.id, c.name]));
        return products
            .filter(p => p.stock > 0)
            .map(p => ({
            productId: p.id,
            sku: p.sku,
            productName: p.name,
            categoryName: catMap.get(p.categoryId) ?? "-",
            stock: p.stock,
            unitPrice: p.price,
            totalValue: p.price * p.stock,
        }))
            .sort((a, b) => b.totalValue - a.totalValue);
    }
}
//# sourceMappingURL=StockValuationService.js.map