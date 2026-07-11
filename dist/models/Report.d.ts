import { Order } from "./Order.js";
export type ReportType = "SALES" | "PRODUCT" | "CATEGORY" | "USER";
export interface ReportData {
    totalRevenue: number;
    totalOrders: number;
    totalItemsSold: number;
    averageOrderValue: number;
    topProducts: {
        productId: number;
        name: string;
        quantity: number;
        revenue: number;
    }[];
    ordersByStatus: Record<string, number>;
    ordersByPaymentMethod: Record<string, number>;
}
export declare class Report {
    private _id;
    private _type;
    private _startDate;
    private _endDate;
    private _data;
    private _generatedAt;
    private static _nextId;
    constructor(type: ReportType, startDate: Date, endDate: Date, orders: Order[]);
    get id(): number;
    get type(): ReportType;
    get startDate(): Date;
    get endDate(): Date;
    get data(): ReportData;
    get generatedAt(): Date;
    private generateData;
    getFormattedRevenue(): string;
    getFormattedAverage(): string;
    exportToJSON(): string;
    toString(): string;
}
//# sourceMappingURL=Report.d.ts.map