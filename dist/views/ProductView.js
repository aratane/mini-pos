import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
export class ProductView {
    tableBody;
    form;
    searchInput;
    categorySelect;
    filterCategorySelect;
    messageDiv;
    categoryMap = new Map();
    editIdInput;
    submitBtn;
    cancelEditBtn;
    formSummary;
    onSave;
    onDelete;
    onSearch;
    onFilterCategory;
    onEdit;
    constructor(onSave, onDelete, onSearch, onFilterCategory, onEdit) {
        this.onSave = onSave;
        this.onDelete = onDelete;
        this.onSearch = onSearch;
        this.onFilterCategory = onFilterCategory;
        this.onEdit = onEdit;
        this.tableBody = document.querySelector("#product-table-body");
        this.form = document.querySelector("#product-form");
        this.searchInput = document.querySelector("#product-search");
        this.categorySelect = document.querySelector("#category-select");
        this.filterCategorySelect = document.querySelector("#filter-category");
        this.messageDiv = document.querySelector("#product-message");
        this.editIdInput = document.querySelector("#product-form input[name='edit-id']");
        this.submitBtn = document.querySelector("#product-submit-btn");
        this.cancelEditBtn = document.querySelector("#product-cancel-edit");
        this.formSummary = document.querySelector("#product-form-container summary");
        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.searchInput.addEventListener("input", () => {
            this.onSearch(this.searchInput.value);
        });
        this.filterCategorySelect.addEventListener("change", () => {
            const val = this.filterCategorySelect.value;
            this.onFilterCategory(val ? Number(val) : null);
        });
        this.cancelEditBtn.addEventListener("click", () => this.cancelEdit());
    }
    renderProducts(products) {
        if (products.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center;">
                        Tidak ada produk ditemukan
                    </td>
                </tr>`;
            return;
        }
        this.tableBody.innerHTML = products
            .map(p => `
                <tr data-id="${p.id}">
                    <td><code>${this.escapeHtml(p.sku)}</code></td>
                    <td>${this.escapeHtml(p.name)}</td>
                    <td>${this.escapeHtml(this.categoryMap.get(p.categoryId) ?? `#${p.categoryId}`)}</td>
                    <td>Rp ${p.price.toLocaleString("id-ID")}</td>
                    <td>
                        ${p.stock}
                        ${p.isLowStock ? '<mark>LOW</mark>' : ""}
                    </td>
                    <td>
                        <div class="grid" style="gap: 0.5rem;">
                            <button class="btn-edit outline" data-id="${p.id}" style="margin:0;">
                                Edit
                            </button>
                            <button class="btn-delete outline secondary" data-id="${p.id}" style="margin:0;">
                                Hapus
                            </button>
                        </div>
                    </td>
                </tr>`)
            .join("");
        this.bindRowEvents();
    }
    renderCategories(categories) {
        this.categoryMap.clear();
        const formOptions = categories
            .map(c => {
            this.categoryMap.set(c.id, c.name);
            return `<option value="${c.id}">${this.escapeHtml(c.name)}</option>`;
        })
            .join("");
        this.categorySelect.innerHTML =
            '<option value="">-- Pilih Kategori --</option>' + formOptions;
        this.filterCategorySelect.innerHTML =
            '<option value="">Semua Kategori</option>' + formOptions;
    }
    highlightRow(id) {
        const row = this.tableBody.querySelector(`tr[data-id="${id}"]`);
        if (row) {
            row.classList.remove("row-highlight");
            void row.offsetWidth;
            row.classList.add("row-highlight");
        }
    }
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "";
        this.messageDiv.setAttribute("role", "alert");
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "var(--pico-color-red-500, red)";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.style.color = "";
        }, 5_000);
    }
    populateForm(product) {
        this.form.querySelector("[name='sku']").value = product.sku;
        this.form.querySelector("[name='name']").value = product.name;
        this.form.querySelector("[name='categoryId']").value = String(product.categoryId);
        this.form.querySelector("[name='price']").value = String(product.price);
        this.form.querySelector("[name='stock']").value = String(product.stock);
        this.form.querySelector("[name='description']").value = product.description;
        this.editIdInput.value = String(product.id);
        this.submitBtn.textContent = "Update";
        this.cancelEditBtn.style.display = "inline-block";
        this.formSummary.textContent = `Edit Produk: ${product.name}`;
        const details = this.form.closest("details");
        if (details)
            details.open = true;
    }
    resetForm() {
        this.form.reset();
        this.editIdInput.value = "";
        this.submitBtn.textContent = "Simpan";
        this.cancelEditBtn.style.display = "none";
        this.formSummary.textContent = "Tambah Produk Baru";
    }
    cancelEdit() {
        this.resetForm();
    }
    handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.form);
        const editIdStr = this.editIdInput.value;
        this.onSave({
            sku: formData.get("sku"),
            name: formData.get("name"),
            categoryId: Number(formData.get("categoryId")),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            description: formData.get("description") ?? "",
        }, editIdStr ? Number(editIdStr) : null);
    }
    bindRowEvents() {
        this.tableBody.querySelectorAll(".btn-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                if (confirm("Yakin hapus produk ini?")) {
                    this.onDelete(id);
                }
            });
        });
        this.tableBody.querySelectorAll(".btn-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                this.onEdit(id);
            });
        });
    }
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
//# sourceMappingURL=ProductView.js.map