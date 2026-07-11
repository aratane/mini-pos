import { ProductView } from "../views/ProductView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";

export class ProductController {
    private view: ProductView;
    private api: BrowserAPI;

    constructor() {
        this.api = new BrowserAPI();

        this.view = new ProductView(
            (data, editId) => this.handleSave(data, editId),
            (id) => this.handleDelete(id),
            (keyword) => this.handleSearch(keyword),
            (categoryId) => this.handleFilterCategory(categoryId),
            (id) => this.handleEdit(id),
        );
    }

    async init(): Promise<void> {
        await this.loadCategories();
        await this.loadProducts();
    }

    private async handleSave(data: any, editId: number | null): Promise<void> {
        try {
            const result = editId
                ? await this.api.productUpdate(editId, data)
                : await this.api.productCreate(data);

            if (result.success) {
                this.view.showSuccess(
                    editId
                        ? `Produk "${data.name}" berhasil diupdate`
                        : `Produk "${data.name}" berhasil disimpan`,
                );
                this.view.resetForm();
                await this.loadProducts();
                if (editId) this.view.highlightRow(editId);
            } else {
                this.view.showError("Server error: " + result.error);
            }
        } catch (err) {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleDelete(id: number): Promise<void> {
        try {
            const result = await this.api.productDelete(id);
            if (result.success) {
                this.view.showSuccess("Produk berhasil dihapus");
                await this.loadProducts();
            } else {
                this.view.showError("Server error: " + result.error);
            }
        } catch (err) {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleSearch(keyword: string): Promise<void> {
        try {
            const result = await this.api.productSearch(keyword);
            if (result.success && result.data) {
                this.view.renderProducts(this.mapProducts(result.data));
            }
        } catch (err) {
            console.warn("[ProductController] Error:", err);
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleFilterCategory(categoryId: number | null): Promise<void> {
        try {
            const result = categoryId
                ? await this.api.productFilterByCategory(categoryId)
                : await this.api.productGetAll();
            if (result.success && result.data) {
                this.view.renderProducts(this.mapProducts(result.data));
            }
        } catch {
            // silent
        }
    }

    private async handleEdit(id: number): Promise<void> {
        try {
            const result = await this.api.productGetById(id);
            if (result.success && result.data) {
                const p = result.data;
                const product = new Product(
                    p.id, p.sku, p.name, p.price, p.stock, p.categoryId, p.description,
                );
                this.view.populateForm(product);
            } else {
                this.view.showError("Gagal memuat data produk.");
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async loadProducts(): Promise<void> {
        try {
            const result = await this.api.productGetAll();
            if (result.success && result.data) {
                this.view.renderProducts(this.mapProducts(result.data));
            }
        } catch {
            this.view.showError("Gagal memuat data produk.");
        }
    }

    private async loadCategories(): Promise<void> {
        try {
            const result = await this.api.categoryGetAll();
            if (result.success && result.data) {
                const categories = result.data.map(
                    (c: any) => new Category(c.id, c.name, c.description),
                );
                this.view.renderCategories(categories);
            }
        } catch {
            // silent
        }
    }

    private mapProducts(data: any[]): Product[] {
        return data.map(
            (p: any) => new Product(p.id, p.sku, p.name, p.price, p.stock, p.categoryId, p.description),
        );
    }
}
