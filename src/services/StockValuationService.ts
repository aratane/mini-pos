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
export class StockValuationService {
    constructor(
        private productRepo: ProductRepository,
        private categoryRepo: CategoryRepository
    ) {}

    /**
     * Total nilai inventaris dari semua produk aktif yang memiliki stok.
     */
    getValuation(): number {
        const products = this.productRepo.findAll();
        return products
            .filter(p => p.stock > 0)
            .reduce((total, p) => total + p.price * p.stock, 0);
    }

    /**
     * Breakdown nilai inventaris per kategori, diurutkan
     * dari nilai tertinggi ke terendah.
     */
    getValuationByCategory(): CategoryValuation[] {
        const products = this.productRepo.findAll();
        const categories = this.categoryRepo.findAll();

        return categories
            .map(cat => {
                const catProducts = products.filter(p => p.categoryId === cat.id);
                const totalValue = catProducts.reduce(
                    (sum, p) => sum + p.price * p.stock,
                    0
                );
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
    getDetailedValuation(): ProductValuation[] {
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
