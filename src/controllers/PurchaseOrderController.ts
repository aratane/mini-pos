import { BrowserAPI } from "../utils/BrowserAPI.js";
import { PurchaseOrderView } from "../views/PurchaseOrderView.js";
import type { POFormData } from "../views/PurchaseOrderView.js";
import { Supplier } from "../models/Supplier.js";
import { Product } from "../models/Product.js";

export class PurchaseOrderController {
    private view: PurchaseOrderView;
    private api: BrowserAPI;

    constructor() {
        this.api = new BrowserAPI();

        this.view = new PurchaseOrderView(
            (data) => this.handleSave(data),
            (id, status) => this.handleUpdateStatus(id, status),
            (id) => this.handleReceive(id),
            () => this.handleAutoDraft(),
            (id) => this.handleViewDetail(id),
            () => this.loadSuppliersForForm(),
            () => this.loadProductsForForm(),
        );

        // Listen for refresh event from view
        document.addEventListener("po-refresh", () => {
            this.loadPOs().catch(() => { /* silent */ });
        });
    }

    async init(): Promise<void> {
        await this.loadPOs();
    }

    // ──────────────── ACTION HANDLERS ────────────────

    private async handleSave(data: POFormData): Promise<void> {
        const payload: Record<string, unknown> = {
            supplierId: data.supplierId,
            notes: data.notes,
            items: data.items.map((item) => ({
                productId: item.productId,
                productName: item.productName,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: item.quantity * item.unitPrice,
            })),
        };

        try {
            const result = await this.api.poCreate(payload);
            if (result.success) {
                this.view.showSuccess("Purchase Order berhasil disimpan");
                this.view.resetForm();
                await this.loadPOs();
            } else {
                this.view.showError("Server error: " + (result.error ?? "Unknown error"));
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleUpdateStatus(id: number, status: string): Promise<void> {
        try {
            const result = await this.api.poUpdateStatus(id, status);
            if (result.success) {
                const msg =
                    status === "ORDERED"
                        ? "PO berhasil dipesan"
                        : "PO berhasil dibatalkan";
                this.view.showSuccess(msg);
                await this.loadPOs();
            } else {
                this.view.showError("Server error: " + (result.error ?? "Gagal update status"));
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleReceive(id: number): Promise<void> {
        let userId = 1; // default fallback
        try {
            const raw = sessionStorage.getItem("mini_pos_user");
            if (raw) {
                const user = JSON.parse(raw) as { id?: number };
                if (user.id) userId = user.id;
            }
        } catch {
            /* ignore */
        }

        try {
            const result = await this.api.poReceive(id, userId);
            if (result.success) {
                // Fetch updated PO for receipt
                const updated = await this.api.poGetById(id);
                if (updated.success && updated.data) {
                    this.view.showReceipt(updated.data);
                }
                this.view.showSuccess("Barang berhasil diterima");
                await this.loadPOs();
            } else {
                this.view.showError("Server error: " + (result.error ?? "Gagal menerima barang"));
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleAutoDraft(): Promise<void> {
        try {
            const lowStockRes = await this.api.productLowStock();
            if (!lowStockRes.success || !lowStockRes.data) {
                this.view.showError("Gagal memuat produk low-stock.");
                return;
            }

            const lowStockProducts = lowStockRes.data as Record<string, unknown>[];

            if (lowStockProducts.length === 0) {
                this.view.showSuccess("Tidak ada produk dengan stok menipis.");
                return;
            }

            // Load suppliers to assign
            const suppliersRes = await this.api.supplierGetAll();
            let supplierId = 1;
            if (suppliersRes.success && suppliersRes.data && suppliersRes.data.length > 0) {
                const first = suppliersRes.data[0] as Record<string, unknown>;
                supplierId = Number(first.id ?? 1);
            }

            let draftCount = 0;
            for (const prod of lowStockProducts) {
                const prodData = prod as Record<string, unknown>;
                const payload: Record<string, unknown> = {
                    supplierId,
                    notes: `Auto-draft: stok ${String(prodData.name ?? "")} menipis (sisa ${String(prodData.stock ?? "?")})`,
                    items: [
                        {
                            productId: Number(prodData.id),
                            productName: String(prodData.name ?? ""),
                            quantity: 10, // default reorder qty
                            unitPrice: Number(prodData.price ?? 0),
                            subtotal: 10 * Number(prodData.price ?? 0),
                        },
                    ],
                };

                const result = await this.api.poCreate(payload);
                if (result.success) {
                    draftCount++;
                }
            }

            if (draftCount > 0) {
                this.view.showSuccess(
                    `${draftCount} draft PO berhasil dibuat untuk ${lowStockProducts.length} produk low-stock.`,
                );
            } else {
                this.view.showError("Gagal membuat draft PO.");
            }

            await this.loadPOs();
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    private async handleViewDetail(id: number): Promise<void> {
        try {
            const result = await this.api.poGetById(id);
            if (result.success && result.data) {
                const po = result.data as Record<string, unknown>;
                // If items are missing, fetch items
                if (!po.items) {
                    po.items = [];
                }
                this.view.renderDetail(po);
            } else {
                this.view.showError("Server error: " + (result.error ?? "Gagal memuat detail PO"));
            }
        } catch {
            this.view.showError("Gagal terhubung ke server.");
        }
    }

    // ──────────────── DATA LOADERS ────────────────

    private async loadPOs(): Promise<void> {
        try {
            const result = await this.api.poGetAll();
            if (result.success && result.data) {
                const pos = result.data as Record<string, unknown>[];
                // Map supplierName into each PO (if not already present)
                const posEnriched = await this.enrichPOSupplierNames(pos);
                this.view.renderPOList(posEnriched);
            } else {
                this.view.showError("Server error: " + (result.error ?? "Gagal memuat PO"));
            }
        } catch {
            this.view.showError("Gagal memuat data purchase order.");
        }
    }

    private async enrichPOSupplierNames(
        pos: Record<string, unknown>[],
    ): Promise<Record<string, unknown>[]> {
        // Check if supplierName is already present
        if (pos.length > 0 && pos[0]?.supplierName) {
            return pos;
        }
        // Load suppliers map
        try {
            const suppliersRes = await this.api.supplierGetAll();
            if (suppliersRes.success && suppliersRes.data) {
                const supplierMap = new Map<number, string>();
                for (const s of suppliersRes.data as Record<string, unknown>[]) {
                    supplierMap.set(Number(s.id), String(s.name ?? ""));
                }
                for (const po of pos) {
                    if (!po.supplierName) {
                        po.supplierName =
                            supplierMap.get(Number(po.supplierId)) ?? `Supplier #${po.supplierId}`;
                    }
                }
            }
        } catch {
            /* keep original data */
        }
        return pos;
    }

    private async loadSuppliersForForm(): Promise<Supplier[]> {
        try {
            const result = await this.api.supplierGetAll();
            if (result.success && result.data) {
                return (result.data as Record<string, unknown>[]).map(
                    (s: Record<string, unknown>) =>
                        new Supplier(
                            Number(s.id),
                            String(s.name ?? ""),
                            String(s.contact ?? ""),
                            String(s.email ?? ""),
                            String(s.address ?? ""),
                        ),
                );
            }
            return [];
        } catch {
            return [];
        }
    }

    private async loadProductsForForm(): Promise<Product[]> {
        try {
            const result = await this.api.productGetAll();
            if (result.success && result.data) {
                return (result.data as Record<string, unknown>[]).map(
                    (p: Record<string, unknown>) =>
                        new Product(
                            Number(p.id),
                            String(p.sku ?? ""),
                            String(p.name ?? ""),
                            Number(p.price ?? 0),
                            Number(p.stock ?? 0),
                            Number(p.categoryId ?? 0),
                            String(p.description ?? ""),
                        ),
                );
            }
            return [];
        } catch {
            return [];
        }
    }
}
