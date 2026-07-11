import { Transaction } from "../models/Transaction.js";
export declare class ReportView {
    private tableBody;
    private byMethodBody;
    private totalRevenueEl;
    private trxCountEl;
    private exportBtn;
    private filterBtn;
    private startDateInput;
    private endDateInput;
    private onFilter;
    private onExport;
    constructor(onFilter: (startDate: string, endDate: string) => void, onExport: () => void);
    renderReport(transactions: Transaction[]): void;
}
//# sourceMappingURL=ReportView.d.ts.map