import { CategoryView } from "../views/CategoryView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { Category } from "../models/Category.js";
export class CategoryController {
    view;
    api;
    constructor() {
        this.api = new BrowserAPI();
        this.view = new CategoryView((data, editId) => this.handleSave(data, editId), (id) => this.handleDelete(id));
    }
    async init() {
        await this.loadCategories();
    }
    async handleSave(data, editId) {
        const payload = { name: data.name, description: data.description };
        try {
            const result = editId
                ? await this.api.categoryUpdate(editId, payload)
                : await this.api.categoryCreate(payload);
            if (result.success) {
                this.view.showSuccess(editId
                    ? `Kategori "${data.name}" berhasil diupdate`
                    : `Kategori "${data.name}" berhasil disimpan`);
                this.view.resetForm();
                await this.loadCategories();
                if (editId)
                    this.view.highlightRow(editId);
            }
            else {
                this.view.showError("Server error: " + result.error);
            }
        }
        catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }
    async handleDelete(id) {
        try {
            const result = await this.api.categoryDelete(id);
            if (result.success) {
                this.view.showSuccess("Kategori berhasil dihapus");
                await this.loadCategories();
            }
            else {
                this.view.showError("Server error: " + result.error);
            }
        }
        catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }
    async loadCategories() {
        try {
            const result = await this.api.categoryGetAll();
            if (result.success && result.data) {
                const categories = result.data.map((c) => new Category(c.id, c.name, c.description));
                categories.forEach((c, i) => {
                    c.productCount = result.data[i].productCount;
                });
                this.view.renderCategories(categories);
            }
        }
        catch {
            this.view.showError("Gagal memuat data kategori.");
        }
    }
}
//# sourceMappingURL=CategoryController.js.map