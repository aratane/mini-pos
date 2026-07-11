import { Transaction } from "../models/Transaction.js";
import type { Product } from "../models/Product.js";
import type { Category } from "../models/Category.js";
export interface TransactionItem {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    subtotal: number;
}
export declare class SalesReport {
    private transactions;
    constructor(transactions: Transaction[]);
    totalRevenue(): number;
    successfulTransactionCount(): number;
    revenueByPaymentMethod(): Map<string, number>;
    topSellingProducts(n?: number): {
        productName: string;
        qtySold: number;
        revenue: number;
    }[];
    transactionsByDateRange(start: Date, end: Date): Transaction[];
    dailySummary(dateString: string): {
        count: number;
        revenue: number;
    };
    dailyRevenue(): Map<string, number>;
    exportToCSV(): string;
    getRevenueByCategory(categories: Category[], products: Product[]): Map<string, number>;
    getHourlyDistribution(): Map<number, number>;
    compareDaily(date1: string, date2: string): {
        date1: {
            count: number;
            revenue: number;
        };
        date2: {
            count: number;
            revenue: number;
        };
        difference: number;
        percentageChange: number;
    };
}
//# sourceMappingURL=SalesReport.d.ts.map