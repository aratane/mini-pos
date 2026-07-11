import { Product } from "../models/Product.js";
/**
 * DashboardView — render metrics dan alert di halaman dashboard.
 */
export declare class DashboardView {
    /**
     * Render metrics cards.
     */
    renderMetrics(data: {
        revenue: number;
        trxCount: number;
        lowStockCount: number;
    }): void;
    /**
     * Render tabel produk low stock.
     */
    renderLowStockTable(products: Product[]): void;
}
//# sourceMappingURL=DashboardView.d.ts.map