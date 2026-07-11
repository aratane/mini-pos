import { Supplier } from "../models/Supplier.js";
export interface SupplierFormData {
    name: string;
    contact: string;
    email?: string;
    address?: string;
}
export declare class SupplierView {
    private tableBody;
    private form;
    private searchInput;
    private nameInput;
    private contactInput;
    private emailInput;
    private addressInput;
    private editIdInput;
    private messageDiv;
    private submitBtn;
    private cancelEditBtn;
    private formSummary;
    private onSave;
    private onDelete;
    private onSearch;
    constructor(onSave: (data: SupplierFormData, editId: number | null) => void, onDelete: (id: number) => void, onSearch: (keyword: string) => void);
    renderSuppliers(suppliers: Supplier[]): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    populateForm(supplier: Supplier): void;
    resetForm(): void;
    highlightRow(id: number): void;
    private handleSubmit;
    private cancelEdit;
    private bindRowEvents;
    private escapeHtml;
}
//# sourceMappingURL=SupplierView.d.ts.map