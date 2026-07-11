import { Category } from "../models/Category.js";
export class CategoryView {
    tableBody;
    form;
    nameInput;
    descriptionInput;
    editIdInput;
    messageDiv;
    submitBtn;
    cancelEditBtn;
    formSummary;
    onSave;
    onDelete;
    constructor(onSave, onDelete) {
        this.onSave = onSave;
        this.onDelete = onDelete;
        this.tableBody = document.querySelector("#category-table-body");
        this.form = document.querySelector("#category-form");
        this.nameInput = document.querySelector("#category-form input[name='name']");
        this.descriptionInput = document.querySelector("#category-form input[name='description']");
        this.editIdInput = document.querySelector("#category-form input[name='edit-id']");
        this.messageDiv = document.querySelector("#category-message");
        this.submitBtn = document.querySelector("#category-submit-btn");
        this.cancelEditBtn = document.querySelector("#category-cancel-edit");
        this.formSummary = document.querySelector("#category-form-container summary");
        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.cancelEditBtn.addEventListener("click", () => this.cancelEdit());
    }
    renderCategories(categories) {
        if (categories.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">
                        Belum ada kategori
                    </td>
                </tr>`;
            return;
        }
        this.tableBody.innerHTML = categories
            .map(c => `
                <tr data-id="${c.id}">
                    <td><strong>${this.escapeHtml(c.name)}</strong></td>
                    <td>${this.escapeHtml(c.description) || "-"}</td>
                    <td>${c.productCount ?? 0}</td>
                    <td>
                        <div class="grid" style="gap: 0.5rem;">
                            <button class="btn-cat-edit outline" data-id="${c.id}" style="margin:0;">
                                Edit
                            </button>
                            <button class="btn-cat-delete outline secondary" data-id="${c.id}" style="margin:0;">
                                Hapus
                            </button>
                        </div>
                    </td>
                </tr>`)
            .join("");
        this.bindRowEvents();
    }
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "success";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "error";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.className = "";
        }, 5_000);
    }
    populateForm(category) {
        this.nameInput.value = category.name;
        this.descriptionInput.value = category.description;
        this.editIdInput.value = String(category.id);
        this.submitBtn.textContent = "Update";
        this.cancelEditBtn.style.display = "inline-block";
        this.formSummary.textContent = `Edit Kategori: ${category.name}`;
        this.formSummary.scrollIntoView({ behavior: "smooth" });
    }
    resetForm() {
        this.form.reset();
        this.editIdInput.value = "";
        this.submitBtn.textContent = "Simpan";
        this.cancelEditBtn.style.display = "none";
        this.formSummary.textContent = "Tambah Kategori Baru";
    }
    highlightRow(id) {
        const row = this.tableBody.querySelector(`tr[data-id="${id}"]`);
        if (row) {
            row.classList.remove("row-highlight");
            void row.offsetWidth;
            row.classList.add("row-highlight");
        }
    }
    handleSubmit(e) {
        e.preventDefault();
        const editIdStr = this.editIdInput.value;
        const editId = editIdStr ? Number(editIdStr) : null;
        this.onSave({
            name: this.nameInput.value.trim(),
            description: this.descriptionInput.value.trim(),
        }, editId);
    }
    cancelEdit() {
        this.resetForm();
    }
    bindRowEvents() {
        this.tableBody.querySelectorAll(".btn-cat-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                if (confirm("Yakin hapus kategori ini?")) {
                    this.onDelete(id);
                }
            });
        });
        this.tableBody.querySelectorAll(".btn-cat-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                const row = e.currentTarget.closest("tr");
                if (row) {
                    const name = row.querySelector("td:nth-child(1) strong")?.textContent ?? "";
                    const desc = row.querySelector("td:nth-child(2)")?.textContent ?? "";
                    this.populateForm(new Category(id, name, desc === "-" ? "" : desc));
                }
            });
        });
    }
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
//# sourceMappingURL=CategoryView.js.map