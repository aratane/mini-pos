import { SupplierView } from "../views/SupplierView.js";
import type { SupplierFormData } from "../views/SupplierView.js";
import { BrowserAPI } from "../utils/BrowserAPI.js";
import { Supplier } from "../models/Supplier.js";

export class SupplierController {
    private view: SupplierView;
    private api: BrowserAPI;

    constructor() {
        this.api = new BrowserAPI();

        this.view = new SupplierView(
            (data, editId) => this.handleSave(data, editId),
            (id) => this.handleDelete(id),
            (keyword) => this.handleSearch(keyword),
        );
    }

    async init(): Promise<void> {
        await this.loadSuppliers();
    }

    private async handleSave(data: SupplierFormData, editId: number | null): Promise<void> {
        const payload: Record<string, unknown> = {
            name: data.name,
            contact: data.contact,
            email: data.email ?? "",
            address: data.address ?? "",
        };
        try {
            const result = editId
                ? await this.api.supplierUpdate(editId, payload)
                : await this.api.supplierCreate(payload);

            if (result.success) {
                this.view.showSuccess(
                    editId
                        ? `Supplier "${data.name}" berhasil diupdate`
                        : `Supplier "${data.name}" berhasil disimpan`,
                );
                this.view.resetForm();
                await this.loadSuppliers();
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
            const result = await this.api.supplierDelete(id);
            if (result.success) {
                this.view.showSuccess("Supplier berhasil dihapus");
                await this.loadSuppliers();
            } else {
                this.view.showError("Server error: " + result.error);
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleSearch(keyword: string): Promise<void> {
        try {
            const result = await this.api.supplierGetAll(keyword);
            if (result.success && result.data) {
                const suppliers = this.mapSuppliers(result.data);
                this.view.renderSuppliers(suppliers);
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async loadSuppliers(keyword?: string): Promise<void> {
        try {
            const result = await this.api.supplierGetAll(keyword);
            if (result.success && result.data) {
                const suppliers = this.mapSuppliers(result.data);
                this.view.renderSuppliers(suppliers);
            }
        } catch {
            this.view.showError("Gagal memuat data supplier.");
        }
    }

    private mapSuppliers(data: any[]): Supplier[] {
        return data.map(
            (s: any) => {
                const supplier = new Supplier(s.id, s.name, s.contact, s.email, s.address);
                (supplier as any).isActive = s.isActive ?? true;
                return supplier;
            },
        );
    }
}