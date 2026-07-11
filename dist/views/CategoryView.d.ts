import { Category } from "../models/Category.js";
export interface CategoryFormData {
    name: string;
    description: string;
}
export declare class CategoryView {
    private tableBody;
    private form;
    private nameInput;
    private descriptionInput;
    private editIdInput;
    private messageDiv;
    private submitBtn;
    private cancelEditBtn;
    private formSummary;
    private onSave;
    private onDelete;
    constructor(onSave: (data: CategoryFormData, editId: number | null) => void, onDelete: (id: number) => void);
    renderCategories(categories: Category[]): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    populateForm(category: Category): void;
    resetForm(): void;
    highlightRow(id: number): void;
    private handleSubmit;
    private cancelEdit;
    private bindRowEvents;
    private escapeHtml;
}
//# sourceMappingURL=CategoryView.d.ts.map