import { DashboardView } from "../views/DashboardView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { Product } from "../models/Product.js";

export class DashboardController {
    private view: DashboardView;
    private api: BrowserAPI;

    constructor() {
        this.view = new DashboardView();
        this.api = new BrowserAPI();
    }

    async init(): Promise<void> {
        try {
            const [reportResult, lowStockResult] = await Promise.all([
                this.api.reportGetAll(),
                this.api.productLowStock(),
            ]);

            // Render metrics from report data
            if (reportResult.success && reportResult.data) {
                this.view.renderMetrics({
                    revenue: reportResult.data.todayRevenue ?? 0,
                    trxCount: reportResult.data.todayTrxCount ?? 0,
                    lowStockCount: reportResult.data.lowStockCount ?? 0,
                });
            }

            // Render low stock table
            if (lowStockResult.success && lowStockResult.data) {
                const products = lowStockResult.data.map(
                    (p: any) => new Product(p.id, p.sku, p.name, p.price, p.stock, p.categoryId, p.description),
                );
                this.view.renderLowStockTable(products);
            }
        } catch {
            this.view.renderMetrics({ revenue: 0, trxCount: 0, lowStockCount: 0 });
        }
    }
}
