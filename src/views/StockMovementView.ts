export interface StockMovementViewCallbacks {
    onFilter: (type: string | undefined, productId: number | undefined, startDate: string | undefined, endDate: string | undefined) => void;
    onLoadProducts: () => void;
    onLoadValuation: () => void;
    onLoadPerformance: () => void;
}

export class StockMovementView {
    private tableBody: HTMLTableSectionElement;
    private messageDiv: HTMLElement;
    private typeFilter: HTMLSelectElement;
    private productFilter: HTMLSelectElement;
    private startDateInput: HTMLInputElement;
    private endDateInput: HTMLInputElement;
    private filterBtn: HTMLButtonElement;
    private resetBtn: HTMLButtonElement;
    private valuationTotal: HTMLElement;
    private valuationBody: HTMLTableSectionElement;
    private performanceBody: HTMLTableSectionElement;

    private callbacks: StockMovementViewCallbacks;

    constructor(callbacks: StockMovementViewCallbacks) {
        this.callbacks = callbacks;

        this.tableBody = document.querySelector("#sm-table-body")!;
        this.messageDiv = document.querySelector("#sm-message")!;
        this.typeFilter = document.querySelector("#sm-type-filter")!;
        this.productFilter = document.querySelector("#sm-product-filter")!;
        this.startDateInput = document.querySelector("#sm-start-date")!;
        this.endDateInput = document.querySelector("#sm-end-date")!;
        this.filterBtn = document.querySelector("#sm-filter-btn")!;
        this.resetBtn = document.querySelector("#sm-reset-btn")!;
        this.valuationTotal = document.querySelector("#sm-valuation-total")!;
        this.valuationBody = document.querySelector("#sm-valuation-body")!;
        this.performanceBody = document.querySelector("#sm-performance-body")!;

        this.filterBtn.addEventListener("click", () => this.handleFilter());
        this.resetBtn.addEventListener("click", () => this.handleReset());
    }

    renderMovements(movements: StockMovementRow[]): void {
        if (movements.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center;">
                        Belum ada pergerakan stok
                    </td>
                </tr>`;
            return;
        }

        this.tableBody.innerHTML = movements
            .map(
                m => `
                <tr>
                    <td>${this.escapeHtml(this.formatDate(m.createdAt))}</td>
                    <td><strong>${this.escapeHtml(m.productName)}</strong></td>
                    <td>${this.getTypeBadge(m.movementType)}</td>
                    <td>${m.quantity}</td>
                    <td>${this.escapeHtml(m.reason || "-")}</td>
                    <td>${this.escapeHtml(m.referenceId ? `${m.referenceType || ""} #${m.referenceId}` : "-")}</td>
                    <td>${m.stockBefore}</td>
                    <td>${m.stockAfter}</td>
                </tr>`
            )
            .join("");
    }

    renderValuation(data: StockValuationData): void {
        this.valuationTotal.textContent = `Rp ${Number(data.total).toLocaleString("id-ID")}`;

        if (!data.byCategory || data.byCategory.length === 0) {
            this.valuationBody.innerHTML = `
                <tr>
                    <td colspan="3" style="text-align: center;">
                        Belum ada data valuasi
                    </td>
                </tr>`;
            return;
        }

        this.valuationBody.innerHTML = data.byCategory
            .map(
                c => `
                <tr>
                    <td>${this.escapeHtml(c.categoryName)}</td>
                    <td>${c.productCount}</td>
                    <td>Rp ${Number(c.totalValue).toLocaleString("id-ID")}</td>
                </tr>`
            )
            .join("");
    }

    renderPerformance(data: SupplierPerformanceRow[]): void {
        if (!data || data.length === 0) {
            this.performanceBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">
                        Belum ada data performa supplier
                    </td>
                </tr>`;
            return;
        }

        this.performanceBody.innerHTML = data
            .map(
                s => `
                <tr>
                    <td><strong>${this.escapeHtml(s.supplierName || "-")}</strong></td>
                    <td>${s.totalPOs}</td>
                    <td>Rp ${Number(s.totalSpend).toLocaleString("id-ID")}</td>
                    <td>${s.avgLeadTimeDays}</td>
                </tr>`
            )
            .join("");
    }

    populateProductFilter(products: ProductOption[]): void {
        // Keep the "Semua Produk" option, replace the rest
        const currentValue = this.productFilter.value;
        this.productFilter.innerHTML = `<option value="">Semua Produk</option>`;
        products.forEach(p => {
            const opt = document.createElement("option");
            opt.value = String(p.id);
            opt.textContent = p.name;
            this.productFilter.appendChild(opt);
        });
        // Restore selection if still valid
        if (currentValue) {
            this.productFilter.value = currentValue;
        }
    }

    showSuccess(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "success";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }

    showError(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "error";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.className = "";
        }, 5_000);
    }

    private handleFilter(): void {
        const type = this.typeFilter.value || undefined;
        const productIdStr = this.productFilter.value;
        const productId = productIdStr ? Number(productIdStr) : undefined;
        const startDate = this.startDateInput.value || undefined;
        const endDate = this.endDateInput.value || undefined;
        this.callbacks.onFilter(type, productId, startDate, endDate);
    }

    private handleReset(): void {
        this.typeFilter.value = "";
        this.productFilter.value = "";
        this.startDateInput.value = "";
        this.endDateInput.value = "";
        this.callbacks.onFilter(undefined, undefined, undefined, undefined);
    }

    private getTypeBadge(type: string): string {
        const colors: Record<string, string> = {
            IN: "#198754",
            OUT: "#dc3545",
            ADJUSTMENT: "#ffc107",
        };
        const color = colors[type] || "#6c757d";
        return `<span style="background-color: ${color}; color: #fff; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">${this.escapeHtml(type)}</span>`;
    }

    private formatDate(dateStr: string): string {
        if (!dateStr) return "-";
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString("id-ID", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        } catch {
            return dateStr;
        }
    }

    private escapeHtml(text: string): string {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}

// ========================
// Type definitions
// ========================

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