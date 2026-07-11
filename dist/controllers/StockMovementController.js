import { StockMovementView } from "../views/StockMovementView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
export class StockMovementController {
    view;
    api;
    constructor() {
        this.api = new BrowserAPI();
        this.view = new StockMovementView({
            onFilter: (type, productId, startDate, endDate) => this.handleFilter(type, productId, startDate, endDate),
            onLoadProducts: () => this.loadProducts(),
            onLoadValuation: () => this.loadValuation(),
            onLoadPerformance: () => this.loadPerformance(),
        });
    }
    async init() {
        await Promise.all([
            this.loadMovements(),
            this.loadProducts(),
            this.loadValuation(),
            this.loadPerformance(),
        ]);
    }
    async handleFilter(type, productId, startDate, endDate) {
        await this.loadMovements(productId, type, startDate, endDate);
    }
    async loadMovements(productId, type, startDate, endDate) {
        try {
            const result = await this.api.stockMovementGetAll(productId, type, startDate, endDate);
            if (result.success && result.data) {
                const movements = result.data;
                this.view.renderMovements(movements);
            }
            else {
                this.view.showError("Server error: " + (result.error ?? "Gagal memuat data pergerakan stok"));
            }
        }
        catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }
    async loadProducts() {
        try {
            const result = await this.api.productGetAll();
            if (result.success && result.data) {
                const products = result.data.map((p) => ({
                    id: Number(p.id),
                    name: String(p.name),
                }));
                this.view.populateProductFilter(products);
            }
        }
        catch {
            // Silently fail — product filter just stays empty
        }
    }
    async loadValuation() {
        try {
            const result = await this.api.stockValuationGet();
            if (result.success && result.data) {
                const valuation = result.data;
                this.view.renderValuation(valuation);
            }
        }
        catch {
            // Silently fail — valuation section stays empty
        }
    }
    async loadPerformance() {
        try {
            const result = await this.api.supplierPerformanceGet();
            if (result.success && result.data) {
                const performance = result.data;
                this.view.renderPerformance(performance);
            }
        }
        catch {
            // Silently fail — performance section stays empty
        }
    }
}
//# sourceMappingURL=StockMovementController.js.map