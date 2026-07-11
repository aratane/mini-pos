export declare class BrowserAPI {
    private fetchApi;
    productGetAll(): Promise<any>;
    productGetById(id: number): Promise<any>;
    productCreate(data: Record<string, unknown>): Promise<any>;
    productUpdate(id: number, data: Record<string, unknown>): Promise<any>;
    productDelete(id: number): Promise<any>;
    productSearch(keyword: string): Promise<any>;
    productFilterByCategory(categoryId: number): Promise<any>;
    productLowStock(): Promise<any>;
    categoryGetAll(): Promise<any>;
    categoryCreate(data: Record<string, unknown>): Promise<any>;
    categoryUpdate(id: number, data: Record<string, unknown>): Promise<any>;
    categoryDelete(id: number): Promise<any>;
    transactionProcess(data: Record<string, unknown>): Promise<any>;
    transactionGetByDateRange(startDate: string, endDate: string): Promise<any>;
    authLogin(username: string, password: string): Promise<any>;
    userGetAll(): Promise<any>;
    userCreate(data: Record<string, unknown>): Promise<any>;
    userUpdate(id: number, data: Record<string, unknown>): Promise<any>;
    userDelete(id: number): Promise<any>;
    reportGetAll(): Promise<any>;
    supplierGetAll(keyword?: string): Promise<any>;
    supplierGetById(id: number): Promise<any>;
    supplierCreate(data: Record<string, unknown>): Promise<any>;
    supplierUpdate(id: number, data: Record<string, unknown>): Promise<any>;
    supplierDelete(id: number): Promise<any>;
    poGetAll(supplierId?: number, status?: string): Promise<any>;
    poGetById(id: number): Promise<any>;
    poCreate(data: Record<string, unknown>): Promise<any>;
    poUpdateStatus(id: number, status: string, userId?: number): Promise<any>;
    poReceive(id: number, userId: number): Promise<any>;
    stockMovementGetAll(productId?: number, type?: string, startDate?: string, endDate?: string): Promise<any>;
    stockMovementCreate(data: Record<string, unknown>): Promise<any>;
    stockValuationGet(): Promise<any>;
    supplierPerformanceGet(): Promise<any>;
}
//# sourceMappingURL=BrowserAPI.d.ts.map