import { StockMovementView } from "../views/StockMovementView.js";
import type { StockMovementRow, StockValuationData, SupplierPerformanceRow, ProductOption } from "../views/StockMovementView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";

export class StockMovementController {
    private view: StockMovementView;
    private api: BrowserAPI;

    constructor() {
        this.api = new BrowserAPI();

        this.view = new StockMovementView({
            onFilter: (type, productId, startDate, endDate) => this.handleFilter(type, productId, startDate, endDate),
            onLoadProducts: () => this.loadProducts(),
            onLoadValuation: () => this.loadValuation(),
            onLoadPerformance: () => this.loadPerformance(),
        });
    }

    async init(): Promise<void> {
        await Promise.all([
            this.loadMovements(),
            this.loadProducts(),
            this.loadValuation(),
            this.loadPerformance(),
        ]);
    }

    private async handleFilter(type?: string, productId?: number, startDate?: string, endDate?: string): Promise<void> {
        await this.loadMovements(productId, type, startDate, endDate);
    }

    private async loadMovements(productId?: number, type?: string, startDate?: string, endDate?: string): Promise<void> {
        try {
            const result = await this.api.stockMovementGetAll(productId, type, startDate, endDate);
            if (result.success && result.data) {
                const movements: StockMovementRow[] = result.data;
                this.view.renderMovements(movements);
            } else {
                this.view.showError("Server error: " + (result.error ?? "Gagal memuat data pergerakan stok"));
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async loadProducts(): Promise<void> {
        try {
            const result = await this.api.productGetAll();
            if (result.success && result.data) {
                const products: ProductOption[] = result.data.map((p: Record<string, unknown>) => ({
                    id: Number(p.id),
                    name: String(p.name),
                }));
                this.view.populateProductFilter(products);
            }
        } catch {
            // Silently fail — product filter just stays empty
        }
    }

    private async loadValuation(): Promise<void> {
        try {
            const result = await this.api.stockValuationGet();
            if (result.success && result.data) {
                const valuation: StockValuationData = result.data;
                this.view.renderValuation(valuation);
            }
        } catch {
            // Silently fail — valuation section stays empty
        }
    }

    private async loadPerformance(): Promise<void> {
        try {
            const result = await this.api.supplierPerformanceGet();
            if (result.success && result.data) {
                const performance: SupplierPerformanceRow[] = result.data;
                this.view.renderPerformance(performance);
            }
        } catch {
            // Silently fail — performance section stays empty
        }
    }
}