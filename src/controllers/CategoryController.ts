import { CategoryView } from "../views/CategoryView.js";
import type { CategoryFormData } from "../views/CategoryView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { Category } from "../models/Category.js";

export class CategoryController {
    private view: CategoryView;
    private api: BrowserAPI;

    constructor() {
        this.api = new BrowserAPI();

        this.view = new CategoryView(
            (data, editId) => this.handleSave(data, editId),
            (id) => this.handleDelete(id),
        );
    }

    async init(): Promise<void> {
        await this.loadCategories();
    }

    private async handleSave(data: CategoryFormData, editId: number | null): Promise<void> {
        const payload: Record<string, unknown> = { name: data.name, description: data.description };
        try {
            const result = editId
                ? await this.api.categoryUpdate(editId, payload)
                : await this.api.categoryCreate(payload);

            if (result.success) {
                this.view.showSuccess(
                    editId
                        ? `Kategori "${data.name}" berhasil diupdate`
                        : `Kategori "${data.name}" berhasil disimpan`,
                );
                this.view.resetForm();
                await this.loadCategories();
                if (editId) this.view.highlightRow(editId);
            } else {
                this.view.showError("Server error: " + result.error);
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleDelete(id: number): Promise<void> {
        try {
            const result = await this.api.categoryDelete(id);
            if (result.success) {
                this.view.showSuccess("Kategori berhasil dihapus");
                await this.loadCategories();
            } else {
                this.view.showError("Server error: " + result.error);
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async loadCategories(): Promise<void> {
        try {
            const result = await this.api.categoryGetAll();
            if (result.success && result.data) {
                const categories = result.data.map(
                    (c: any) => new Category(c.id, c.name, c.description),
                );
                (categories as any[]).forEach((c, i) => {
                    (c as any).productCount = result.data[i].productCount;
                });
                this.view.renderCategories(categories);
            }
        } catch {
            this.view.showError("Gagal memuat data kategori.");
        }
    }
}
