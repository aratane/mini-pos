import type { Supplier } from "../models/Supplier.js";
import type { Product } from "../models/Product.js";
export interface POItemFormData {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
}
export interface POFormData {
    supplierId: number;
    notes: string;
    items: POItemFormData[];
}
export declare class PurchaseOrderView {
    private tableBody;
    private messageDiv;
    private listView;
    private detailView;
    private formContainer;
    private form;
    private formSupplierSelect;
    private formNotesTextarea;
    private formItemsBody;
    private formTotalSpan;
    private addItemBtn;
    private cancelFormBtn;
    private autoDraftBtn;
    private refreshBtn;
    private detailCode;
    private detailStatus;
    private detailSupplier;
    private detailNotes;
    private detailItemsBody;
    private detailTotal;
    private detailCreatedAt;
    private detailOrderedAt;
    private detailReceivedAt;
    private detailActions;
    private backToListBtn;
    private itemRowIndex;
    private currentProducts;
    private currentSuppliers;
    private formPopulated;
    private onSave;
    private onUpdateStatus;
    private onReceive;
    private onAutoDraft;
    private onViewDetail;
    private onLoadSuppliers;
    private onLoadProducts;
    constructor(onSave: (data: POFormData) => void, onUpdateStatus: (id: number, status: string) => void, onReceive: (id: number) => void, onAutoDraft: () => void, onViewDetail: (id: number) => void, onLoadSuppliers: () => Promise<Supplier[]>, onLoadProducts: () => Promise<Product[]>);
    renderPOList(pos: Record<string, unknown>[]): void;
    renderDetail(po: Record<string, unknown>): void;
    showListView(): void;
    showCreateForm(suppliers: Supplier[], products: Product[]): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    showReceipt(po: Record<string, unknown>): void;
    resetForm(): void;
    populateFormDropdowns(suppliers: Supplier[], products: Product[]): void;
    private getStatusBadge;
    private buildListActions;
    private buildDetailActions;
    private addItemRow;
    private calculateFormTotal;
    private loadFormData;
    private handleSubmit;
    private bindRowEvents;
    private bindDetailEvents;
    private escapeHtml;
}
//# sourceMappingURL=PurchaseOrderView.d.ts.map