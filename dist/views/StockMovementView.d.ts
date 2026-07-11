export interface StockMovementViewCallbacks {
    onFilter: (type: string | undefined, productId: number | undefined, startDate: string | undefined, endDate: string | undefined) => void;
    onLoadProducts: () => void;
    onLoadValuation: () => void;
    onLoadPerformance: () => void;
}
export declare class StockMovementView {
    private tableBody;
    private messageDiv;
    private typeFilter;
    private productFilter;
    private startDateInput;
    private endDateInput;
    private filterBtn;
    private resetBtn;
    private valuationTotal;
    private valuationBody;
    private performanceBody;
    private callbacks;
    constructor(callbacks: StockMovementViewCallbacks);
    renderMovements(movements: StockMovementRow[]): void;
    renderValuation(data: StockValuationData): void;
    renderPerformance(data: SupplierPerformanceRow[]): void;
    populateProductFilter(products: ProductOption[]): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    private handleFilter;
    private handleReset;
    private getTypeBadge;
    private formatDate;
    private escapeHtml;
}
export interface StockMovementRow {
    id: number;
    productId: number;
    productName: string;
    movementType: string;
    quantity: number;
    reason: string;
    referenceId: number | null;
    referenceType: string | null;
    stockBefore: number;
    stockAfter: number;
    createdAt: string;
}
export interface StockValuationData {
    total: number;
    byCategory: StockValuationCategory[];
}
export interface StockValuationCategory {
    categoryName: string;
    totalValue: number;
    productCount: number;
}
export interface SupplierPerformanceRow {
    supplierName: string | null;
    totalPOs: number;
    totalSpend: number;
    avgLeadTimeDays: number;
}
export interface ProductOption {
    id: number;
    name: string;
}
//# sourceMappingURL=StockMovementView.d.ts.map