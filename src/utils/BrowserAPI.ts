const API_BASE_URL = "http://localhost:3000/api";

export class BrowserAPI {
    private async fetchApi(endpoint: string, options: RequestInit = {}): Promise<any> {
        try {
            // Lampirkan role user dari session untuk auth middleware di server
            let role: string | undefined;
            try {
                const raw = sessionStorage.getItem("mini_pos_user");
                if (raw) role = (JSON.parse(raw) as { role?: string }).role;
            } catch { /* sessionStorage mungkin tidak tersedia */ }

            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...(role ? { "x-user-role": role } : {}),
                    ...options.headers,
                },
            });
            return await response.json();
        } catch (error) {
            console.error(`Gagal menghubungkan ke server ${endpoint}:`, error);
            return { success: false, error: String(error) };
        }
    }

    // ======================== PRODUCTS ========================

    async productGetAll(): Promise<any> {
        return this.fetchApi("/products");
    }

    async productGetById(id: number): Promise<any> {
        return this.fetchApi(`/products/${id}`);
    }

    async productCreate(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/products", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async productUpdate(id: number, data: Record<string, unknown>): Promise<any> {
        return this.fetchApi(`/products/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async productDelete(id: number): Promise<any> {
        return this.fetchApi(`/products/${id}`, {
            method: "DELETE",
        });
    }

    async productSearch(keyword: string): Promise<any> {
        return this.fetchApi(`/products?keyword=${encodeURIComponent(keyword)}`);
    }

    async productFilterByCategory(categoryId: number): Promise<any> {
        return this.fetchApi(`/products?categoryId=${categoryId}`);
    }

    async productLowStock(): Promise<any> {
        return this.fetchApi("/products/low-stock");
    }

    // ======================== CATEGORIES ========================

    async categoryGetAll(): Promise<any> {
        return this.fetchApi("/categories");
    }

    async categoryCreate(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/categories", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async categoryUpdate(id: number, data: Record<string, unknown>): Promise<any> {
        return this.fetchApi(`/categories/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async categoryDelete(id: number): Promise<any> {
        return this.fetchApi(`/categories/${id}`, {
            method: "DELETE",
        });
    }

    // ======================== TRANSACTIONS ========================

    async transactionProcess(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/transactions/process", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async transactionGetByDateRange(startDate: string, endDate: string): Promise<any> {
        return this.fetchApi(
            `/transactions/range?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`
        );
    }

    // ======================== AUTH ========================

    async authLogin(username: string, password: string): Promise<any> {
        return this.fetchApi("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });
    }

    // ======================== USERS ========================

    async userGetAll(): Promise<any> {
        return this.fetchApi("/users");
    }

    async userCreate(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/users", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async userUpdate(id: number, data: Record<string, unknown>): Promise<any> {
        return this.fetchApi(`/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }

    async userDelete(id: number): Promise<any> {
        return this.fetchApi(`/users/${id}`, {
            method: "DELETE",
        });
    }

    // ======================== REPORTS ========================

    async reportGetAll(): Promise<any> {
        return this.fetchApi("/reports");
    }

    // ======================== SUPPLIERS ========================

    async supplierGetAll(keyword?: string): Promise<any> {
        const query = keyword ? `?keyword=${encodeURIComponent(keyword)}` : "";
        return this.fetchApi(`/suppliers${query}`);
    }

    async supplierGetById(id: number): Promise<any> {
        return this.fetchApi(`/suppliers/${id}`);
    }

    async supplierCreate(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/suppliers", { method: "POST", body: JSON.stringify(data) });
    }

    async supplierUpdate(id: number, data: Record<string, unknown>): Promise<any> {
        return this.fetchApi(`/suppliers/${id}`, { method: "PUT", body: JSON.stringify(data) });
    }

    async supplierDelete(id: number): Promise<any> {
        return this.fetchApi(`/suppliers/${id}`, { method: "DELETE" });
    }

    // ======================== PURCHASE ORDERS ========================

    async poGetAll(supplierId?: number, status?: string): Promise<any> {
        const params = new URLSearchParams();
        if (supplierId) params.set("supplierId", String(supplierId));
        if (status) params.set("status", status);
        const query = params.toString() ? `?${params}` : "";
        return this.fetchApi(`/purchase-orders${query}`);
    }

    async poGetById(id: number): Promise<any> {
        return this.fetchApi(`/purchase-orders/${id}`);
    }

    async poCreate(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/purchase-orders", { method: "POST", body: JSON.stringify(data) });
    }

    async poUpdateStatus(id: number, status: string, userId?: number): Promise<any> {
        return this.fetchApi(`/purchase-orders/${id}/status`, {
            method: "PUT",
            body: JSON.stringify({ status, userId }),
        });
    }

    async poReceive(id: number, userId: number): Promise<any> {
        return this.fetchApi(`/purchase-orders/${id}/receive?userId=${userId}`);
    }

    // ======================== STOCK MOVEMENTS ========================

    async stockMovementGetAll(productId?: number, type?: string, startDate?: string, endDate?: string): Promise<any> {
        const params = new URLSearchParams();
        if (productId) params.set("productId", String(productId));
        if (type) params.set("type", type);
        if (startDate) params.set("startDate", startDate);
        if (endDate) params.set("endDate", endDate);
        const query = params.toString() ? `?${params}` : "";
        return this.fetchApi(`/stock-movements${query}`);
    }

    async stockMovementCreate(data: Record<string, unknown>): Promise<any> {
        return this.fetchApi("/stock-movements", { method: "POST", body: JSON.stringify(data) });
    }

    // ======================== VALUATION & PERFORMANCE ========================

    async stockValuationGet(): Promise<any> {
        return this.fetchApi("/stock-valuation");
    }

    async supplierPerformanceGet(): Promise<any> {
        return this.fetchApi("/supplier-performance");
    }
}
