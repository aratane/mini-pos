import { Order } from "./Order.js";

export type ReportType = "SALES" | "PRODUCT" | "CATEGORY" | "USER";

export interface ReportData {
    totalRevenue: number;
    totalOrders: number;
    totalItemsSold: number;
    averageOrderValue: number;
    topProducts: { productId: number; name: string; quantity: number; revenue: number }[];
    ordersByStatus: Record<string, number>;
    ordersByPaymentMethod: Record<string, number>;
}

export class Report {
    private _id: number;
    private _type: ReportType;
    private _startDate: Date;
    private _endDate: Date;
    private _data: ReportData;
    private _generatedAt: Date;

    private static _nextId: number = 1;

    constructor(type: ReportType, startDate: Date, endDate: Date, orders: Order[]) {
        if (startDate > endDate) throw new Error("Start date tidak boleh setelah end date");

        this._id = Report._nextId++;
        this._type = type;
        this._startDate = new Date(startDate);
        this._endDate = new Date(endDate);
        this._generatedAt = new Date();
        this._data = this.generateData(orders);
    }

    get id(): number { return this._id; }
    get type(): ReportType { return this._type; }
    get startDate(): Date { return new Date(this._startDate); }
    get endDate(): Date { return new Date(this._endDate); }
    get data(): ReportData { return { ...this._data }; }
    get generatedAt(): Date { return new Date(this._generatedAt); }

    private generateData(orders: Order[]): ReportData {
        const completedOrders = orders.filter(
            order => order.status === "COMPLETED" &&
                order.createdAt >= this._startDate &&
                order.createdAt <= this._endDate
        );

        const totalRevenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = completedOrders.length;
        const totalItemsSold = completedOrders.reduce((sum, order) => sum + order.itemCount, 0);
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        const productMap = new Map<number, { name: string; quantity: number; revenue: number }>();
        
        completedOrders.forEach(order => {
            order.items.forEach(item => {
                const existing = productMap.get(item.productId) || { name: item.productName, quantity: 0, revenue: 0 };
                existing.quantity += item.quantity;
                existing.revenue += item.subtotal;
                productMap.set(item.productId, existing);
            });
        });

        const topProducts = Array.from(productMap.entries())
            .map(([productId, data]) => ({ productId, ...data }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);

        const ordersByStatus: Record<string, number> = {};
        orders.forEach(order => {
            ordersByStatus[order.status] = (ordersByStatus[order.status] || 0) + 1;
        });

        const ordersByPaymentMethod: Record<string, number> = {};
        orders.forEach(order => {
            ordersByPaymentMethod[order.paymentMethod] = (ordersByPaymentMethod[order.paymentMethod] || 0) + 1;
        });

        return {
            totalRevenue,
            totalOrders,
            totalItemsSold,
            averageOrderValue,
            topProducts,
            ordersByStatus,
            ordersByPaymentMethod
        };
    }

    getFormattedRevenue(): string {
        return `Rp ${this._data.totalRevenue.toLocaleString("id-ID")}`;
    }

    getFormattedAverage(): string {
        return `Rp ${this._data.averageOrderValue.toLocaleString("id-ID")}`;
    }

    exportToJSON(): string {
        return JSON.stringify({
            id: this._id,
            type: this._type,
            startDate: this._startDate.toISOString(),
            endDate: this._endDate.toISOString(),
            generatedAt: this._generatedAt.toISOString(),
            data: this._data
        }, null, 2);
    }

    toString(): string {
        return `
=== Laporan ${this._type} ===
Periode: ${this._startDate.toLocaleDateString("id-ID")} - ${this._endDate.toLocaleDateString("id-ID")}
Generated: ${this._generatedAt.toLocaleString("id-ID")}

Ringkasan:
- Total Revenue: ${this.getFormattedRevenue()}
- Total Orders: ${this._data.totalOrders}
- Total Items Sold: ${this._data.totalItemsSold}
- Average Order Value: ${this.getFormattedAverage()}

Top Products:
${this._data.topProducts.slice(0, 5).map((p, i) => `${i + 1}. ${p.name} - ${p.quantity} pcs (${p.revenue.toLocaleString("id-ID")})`).join("\n")}

Orders by Status:
${Object.entries(this._data.ordersByStatus).map(([status, count]) => `- ${status}: ${count}`).join("\n")}
        `.trim();
    }
}