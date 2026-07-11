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

export class SalesReport {
    constructor(private transactions: Transaction[]) {}

    totalRevenue(): number {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((sum, t) => sum + t.totalAmount, 0);
    }

    successfulTransactionCount(): number {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .length;
    }

    revenueByPaymentMethod(): Map<string, number> {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((map, t) => {
                const current = map.get(t.paymentMethod) ?? 0;
                map.set(t.paymentMethod, current + t.totalAmount);
                return map;
            }, new Map<string, number>());
    }

    topSellingProducts(n: number = 5): { productName: string; qtySold: number; revenue: number }[] {
        const allItems = this.transactions
            .filter(t => t.status === "SUCCESS")
            .flatMap(t => t.items);

        const grouped = allItems.reduce((map, item) => {
            const key = item.productName;
            const existing = map.get(key) ?? { productName: key, qtySold: 0, revenue: 0 };
            existing.qtySold += item.quantity;
            existing.revenue += item.subtotal;
            map.set(key, existing);
            return map;
        }, new Map<string, { productName: string; qtySold: number; revenue: number }>());

        return Array.from(grouped.values())
            .sort((a, b) => b.qtySold - a.qtySold)
            .slice(0, n);
    }

    transactionsByDateRange(start: Date, end: Date): Transaction[] {
        return this.transactions.filter(t =>
            t.transactionDate >= start && t.transactionDate <= end
        );
    }

    dailySummary(dateString: string): { count: number; revenue: number } {
        const dayTrx = this.transactions.filter(t =>
            t.transactionDate.toISOString().startsWith(dateString) &&
            t.status === "SUCCESS"
        );
        return {
            count: dayTrx.length,
            revenue: dayTrx.reduce((sum, t) => sum + t.totalAmount, 0)
        };
    }

    dailyRevenue(): Map<string, number> {
        const dailyMap = this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((map, t) => {
                const dateKey = t.transactionDate.toISOString().slice(0, 10);
                const current = map.get(dateKey) ?? 0;
                map.set(dateKey, current + t.totalAmount);
                return map;
            }, new Map<string, number>());

        const sorted = Array.from(dailyMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]));
        
        return new Map(sorted);
    }

    exportToCSV(): string {
        const header = "Kode,Tanggal,Payment Method,Total,Status";
        const rows = this.transactions
            .filter(t => t.status === "SUCCESS")
            .map(t => [
                t.code,
                t.transactionDate.toISOString().slice(0, 10),
                t.paymentMethod,
                t.totalAmount,
                t.status
            ].join(","));
        return [header, ...rows].join("\n");
    }

    getRevenueByCategory(categories: Category[], products: Product[]): Map<string, number> {
        const productToCategory = products.reduce((map, p) => {
            map.set(p.id, p.categoryId);
            return map;
        }, new Map<number, number>());

        const categoryMap = categories.reduce((map, c) => {
            map.set(c.id, c.name);
            return map;
        }, new Map<number, string>());

        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .flatMap(t => t.items)
            .reduce((map, item) => {
                const categoryId = productToCategory.get(item.productId);
                if (categoryId) {
                    const categoryName = categoryMap.get(categoryId) ?? "Unknown";
                    const current = map.get(categoryName) ?? 0;
                    map.set(categoryName, current + item.subtotal);
                }
                return map;
            }, new Map<string, number>());
    }

    getHourlyDistribution(): Map<number, number> {
        return this.transactions
            .filter(t => t.status === "SUCCESS")
            .reduce((map, t) => {
                const hour = t.transactionDate.getHours();
                const current = map.get(hour) ?? 0;
                map.set(hour, current + 1);
                return map;
            }, new Map<number, number>());
    }

    compareDaily(date1: string, date2: string): { date1: { count: number; revenue: number }; date2: { count: number; revenue: number }; difference: number; percentageChange: number } {
        const d1 = this.dailySummary(date1);
        const d2 = this.dailySummary(date2);
        const difference = d2.revenue - d1.revenue;
        const percentageChange = d1.revenue > 0 ? (difference / d1.revenue) * 100 : 0;

        return {
            date1: d1,
            date2: d2,
            difference,
            percentageChange
        };
    }
}