export class StockMovementView {
    tableBody;
    messageDiv;
    typeFilter;
    productFilter;
    startDateInput;
    endDateInput;
    filterBtn;
    resetBtn;
    valuationTotal;
    valuationBody;
    performanceBody;
    callbacks;
    constructor(callbacks) {
        this.callbacks = callbacks;
        this.tableBody = document.querySelector("#sm-table-body");
        this.messageDiv = document.querySelector("#sm-message");
        this.typeFilter = document.querySelector("#sm-type-filter");
        this.productFilter = document.querySelector("#sm-product-filter");
        this.startDateInput = document.querySelector("#sm-start-date");
        this.endDateInput = document.querySelector("#sm-end-date");
        this.filterBtn = document.querySelector("#sm-filter-btn");
        this.resetBtn = document.querySelector("#sm-reset-btn");
        this.valuationTotal = document.querySelector("#sm-valuation-total");
        this.valuationBody = document.querySelector("#sm-valuation-body");
        this.performanceBody = document.querySelector("#sm-performance-body");
        this.filterBtn.addEventListener("click", () => this.handleFilter());
        this.resetBtn.addEventListener("click", () => this.handleReset());
    }
    renderMovements(movements) {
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
            .map(m => `
                <tr>
                    <td>${this.escapeHtml(this.formatDate(m.createdAt))}</td>
                    <td><strong>${this.escapeHtml(m.productName)}</strong></td>
                    <td>${this.getTypeBadge(m.movementType)}</td>
                    <td>${m.quantity}</td>
                    <td>${this.escapeHtml(m.reason || "-")}</td>
                    <td>${this.escapeHtml(m.referenceId ? `${m.referenceType || ""} #${m.referenceId}` : "-")}</td>
                    <td>${m.stockBefore}</td>
                    <td>${m.stockAfter}</td>
                </tr>`)
            .join("");
    }
    renderValuation(data) {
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
            .map(c => `
                <tr>
                    <td>${this.escapeHtml(c.categoryName)}</td>
                    <td>${c.productCount}</td>
                    <td>Rp ${Number(c.totalValue).toLocaleString("id-ID")}</td>
                </tr>`)
            .join("");
    }
    renderPerformance(data) {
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
            .map(s => `
                <tr>
                    <td><strong>${this.escapeHtml(s.supplierName || "-")}</strong></td>
                    <td>${s.totalPOs}</td>
                    <td>Rp ${Number(s.totalSpend).toLocaleString("id-ID")}</td>
                    <td>${s.avgLeadTimeDays}</td>
                </tr>`)
            .join("");
    }
    populateProductFilter(products) {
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
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "success";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "error";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.className = "";
        }, 5_000);
    }
    handleFilter() {
        const type = this.typeFilter.value || undefined;
        const productIdStr = this.productFilter.value;
        const productId = productIdStr ? Number(productIdStr) : undefined;
        const startDate = this.startDateInput.value || undefined;
        const endDate = this.endDateInput.value || undefined;
        this.callbacks.onFilter(type, productId, startDate, endDate);
    }
    handleReset() {
        this.typeFilter.value = "";
        this.productFilter.value = "";
        this.startDateInput.value = "";
        this.endDateInput.value = "";
        this.callbacks.onFilter(undefined, undefined, undefined, undefined);
    }
    getTypeBadge(type) {
        const colors = {
            IN: "#198754",
            OUT: "#dc3545",
            ADJUSTMENT: "#ffc107",
        };
        const color = colors[type] || "#6c757d";
        return `<span style="background-color: ${color}; color: #fff; padding: 0.15rem 0.5rem; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">${this.escapeHtml(type)}</span>`;
    }
    formatDate(dateStr) {
        if (!dateStr)
            return "-";
        try {
            const d = new Date(dateStr);
            return d.toLocaleDateString("id-ID", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        }
        catch {
            return dateStr;
        }
    }
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
//# sourceMappingURL=StockMovementView.js.map