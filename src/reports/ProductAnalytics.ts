import { Product } from "../models/Product.js";

export class ProductAnalytics {
    constructor(private products: Product[]) {}

    getLowStockProducts(threshold: number = 5): Product[] {
        return this.products
            .filter(p => p.stock < threshold && p.isActive)
            .sort((a, b) => a.stock - b.stock);
    }

    getByCategory(): Map<number, Product[]> {
        return this.products.reduce((map, p) => {
            const list = map.get(p.categoryId) ?? [];
            list.push(p);
            map.set(p.categoryId, list);
            return map;
        }, new Map<number, Product[]>());
    }

    searchProducts(keyword: string): Product[] {
        const lower = keyword.toLowerCase();
        return this.products.filter(p =>
            p.name.toLowerCase().includes(lower) || p.sku.toLowerCase().includes(lower)
        );
    }

    getSummary(): { totalProducts: number; activeProducts: number; totalStockValue: number; averagePrice: number; lowStockCount: number } {
        const active = this.products.filter(p => p.isActive);

        return {
            totalProducts: this.products.length,
            activeProducts: active.length,
            totalStockValue: active.reduce((sum, p) => sum + p.price * p.stock, 0),
            averagePrice: active.length
                ? active.reduce((sum, p) => sum + p.price, 0) / active.length
                : 0,
            lowStockCount: active.filter(p => p.isLowStock).length,
        };
    }

    getMostExpensive(n: number = 5): Product[] {
        return this.products
            .filter(p => p.isActive)
            .sort((a, b) => b.price - a.price)
            .slice(0, n);
    }
}