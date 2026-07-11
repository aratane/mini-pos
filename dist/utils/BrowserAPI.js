const API_BASE_URL = "http://localhost:3000/api";
export class BrowserAPI {
    async fetchApi(endpoint, options = {}) {
        try {
            // Lampirkan role user dari session untuk auth middleware di server
            let role;
            try {
                const raw = sessionStorage.getItem("mini_pos_user");
                if (raw)
                    role = JSON.parse(raw).role;
            }
            catch { /* sessionStorage mungkin tidak tersedia */ }
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...(role ? { "x-user-role": role } : {}),
                    ...options.headers,
                },
            });
            return await response.json();
        }
        catch (error) {
            console.error(`Gagal menghubungkan ke server ${endpoint}:`, error);
            return { success: false, error: String(error) };
        }
    }
    // ======================== PRODUCTS ========================
    async productGetAll() {
        return this.fetchApi("/products");
    }
    async productGetById(id) {
        return this.fetchApi(`/products/${id}`);
    }
    async productCreate(data) {
        return this.fetchApi("/products", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async productUpdate(id, data) {
        return this.fetchApi(`/products/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    async productDelete(id) {
        return this.fetchApi(`/products/${id}`, {
            method: "DELETE",
        });
    }
    async productSearch(keyword) {
        return this.fetchApi(`/products?keyword=${encodeURIComponent(keyword)}`);
    }
    async productFilterByCategory(categoryId) {
        return this.fetchApi(`/products?categoryId=${categoryId}`);
    }
    async productLowStock() {
        return this.fetchApi("/products/low-stock");
    }
    // ======================== CATEGORIES ========================
    async categoryGetAll() {
        return this.fetchApi("/categories");
    }
    async categoryCreate(data) {
        return this.fetchApi("/categories", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async categoryUpdate(id, data) {
        return this.fetchApi(`/categories/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    async categoryDelete(id) {
        return this.fetchApi(`/categories/${id}`, {
            method: "DELETE",
        });
    }
    // ======================== TRANSACTIONS ========================
    async transactionProcess(data) {
        return this.fetchApi("/transactions/process", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async transactionGetByDateRange(startDate, endDate) {
        return this.fetchApi(`/transactions/range?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`);
    }
    // ======================== AUTH ========================
    async authLogin(username, password) {
        return this.fetchApi("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });
    }
    // ======================== USERS ========================
    async userGetAll() {
        return this.fetchApi("/users");
    }
    async userCreate(data) {
        return this.fetchApi("/users", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async userUpdate(id, data) {
        return this.fetchApi(`/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    }
    async userDelete(id) {
        return this.fetchApi(`/users/${id}`, {
            method: "DELETE",
        });
    }
    // ======================== REPORTS ========================
    async reportGetAll() {
        return this.fetchApi("/reports");
    }
    // ======================== SUPPLIERS ========================
    async supplierGetAll(keyword) {
        const query = keyword ? `?keyword=${encodeURIComponent(keyword)}` : "";
        return this.fetchApi(`/suppliers${query}`);
    }
    async supplierGetById(id) {
        return this.fetchApi(`/suppliers/${id}`);
    }
    async supplierCreate(data) {
        return this.fetchApi("/suppliers", { method: "POST", body: JSON.stringify(data) });
    }
    async supplierUpdate(id, data) {
        return this.fetchApi(`/suppliers/${id}`, { method: "PUT", body: JSON.stringify(data) });
    }
    async supplierDelete(id) {
        return this.fetchApi(`/suppliers/${id}`, { method: "DELETE" });
    }
    // ======================== PURCHASE ORDERS ========================
    async poGetAll(supplierId, status) {
        const params = new URLSearchParams();
        if (supplierId)
            params.set("supplierId", String(supplierId));
        if (status)
            params.set("status", status);
        const query = params.toString() ? `?${params}` : "";
        return this.fetchApi(`/purchase-orders${query}`);
    }
    async poGetById(id) {
        return this.fetchApi(`/purchase-orders/${id}`);
    }
    async poCreate(data) {
        return this.fetchApi("/purchase-orders", { method: "POST", body: JSON.stringify(data) });
    }
    async poUpdateStatus(id, status, userId) {
        return this.fetchApi(`/purchase-orders/${id}/status`, {
            method: "PUT",
            body: JSON.stringify({ status, userId }),
        });
    }
    async poReceive(id, userId) {
        return this.fetchApi(`/purchase-orders/${id}/receive?userId=${userId}`);
    }
    // ======================== STOCK MOVEMENTS ========================
    async stockMovementGetAll(productId, type, startDate, endDate) {
        const params = new URLSearchParams();
        if (productId)
            params.set("productId", String(productId));
        if (type)
            params.set("type", type);
        if (startDate)
            params.set("startDate", startDate);
        if (endDate)
            params.set("endDate", endDate);
        const query = params.toString() ? `?${params}` : "";
        return this.fetchApi(`/stock-movements${query}`);
    }
    async stockMovementCreate(data) {
        return this.fetchApi("/stock-movements", { method: "POST", body: JSON.stringify(data) });
    }
    // ======================== VALUATION & PERFORMANCE ========================
    async stockValuationGet() {
        return this.fetchApi("/stock-valuation");
    }
    async supplierPerformanceGet() {
        return this.fetchApi("/supplier-performance");
    }
}
//# sourceMappingURL=BrowserAPI.js.map