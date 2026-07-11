import { ReportView } from "../views/ReportView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { SalesReport } from "../reports/SalesReport.js";
import { Transaction } from "../models/Transaction.js";

export class ReportController {
    private view: ReportView;
    private api: BrowserAPI;
    private currentTransactions: Transaction[] = [];

    constructor() {
        this.api = new BrowserAPI();
        this.view = new ReportView(
            (start, end) => this.handleFilter(start, end),
            () => this.handleExport(),
        );
    }

    async init(): Promise<void> {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        await this.handleFilter(
            firstDay.toISOString().slice(0, 10),
            today.toISOString().slice(0, 10),
        );
    }

    private async handleFilter(startDate: string, endDate: string): Promise<void> {
        try {
            const result = await this.api.transactionGetByDateRange(startDate, endDate);
            if (result.success && result.data) {
                this.currentTransactions = result.data.map((t: any) =>
                    Transaction.fromRow({
                        id: t.id,
                        code: t.code,
                        userId: t.userId,
                        items: t.items,
                        totalAmount: t.totalAmount,
                        paymentMethod: t.paymentMethod,
                        status: t.status,
                        transactionDate: new Date(t.transactionDate),
                    })
                );
                this.view.renderReport(this.currentTransactions);
            }
        } catch {
            console.error("Filter error");
        }
    }

    private handleExport(): void {
        if (this.currentTransactions.length === 0) {
            alert("Tidak ada data untuk di-export");
            return;
        }

        const report = new SalesReport(this.currentTransactions);
        const csv = report.exportToCSV();

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
    }
}
