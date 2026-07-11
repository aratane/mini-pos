import { Product } from "../models/Product.js";
export declare class ProductAnalytics {
    private products;
    constructor(products: Product[]);
    getLowStockProducts(threshold?: number): Product[];
    getByCategory(): Map<number, Product[]>;
    searchProducts(keyword: string): Product[];
    getSummary(): {
        totalProducts: number;
        activeProducts: number;
        totalStockValue: number;
        averagePrice: number;
        lowStockCount: number;
    };
    getMostExpensive(n?: number): Product[];
}
//# sourceMappingURL=ProductAnalytics.d.ts.map