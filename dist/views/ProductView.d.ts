import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
export declare class ProductView {
    private tableBody;
    private form;
    private searchInput;
    private categorySelect;
    private filterCategorySelect;
    private messageDiv;
    private categoryMap;
    private editIdInput;
    private submitBtn;
    private cancelEditBtn;
    private formSummary;
    private onSave;
    private onDelete;
    private onSearch;
    private onFilterCategory;
    private onEdit;
    constructor(onSave: (data: any, editId: number | null) => void, onDelete: (id: number) => void, onSearch: (keyword: string) => void, onFilterCategory: (categoryId: number | null) => void, onEdit: (id: number) => void);
    renderProducts(products: Product[]): void;
    renderCategories(categories: Category[]): void;
    highlightRow(id: number): void;
    showSuccess(message: string): void;
    showError(message: string): void;
    populateForm(product: Product): void;
    resetForm(): void;
    private cancelEdit;
    private handleSubmit;
    private bindRowEvents;
    private escapeHtml;
}
//# sourceMappingURL=ProductView.d.ts.map