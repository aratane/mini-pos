import { Category } from "../models/Category.js";

export interface CategoryFormData {
    name: string;
    description: string;
}

export class CategoryView {
    private tableBody: HTMLTableSectionElement;
    private form: HTMLFormElement;
    private nameInput: HTMLInputElement;
    private descriptionInput: HTMLInputElement;
    private editIdInput: HTMLInputElement;
    private messageDiv: HTMLElement;
    private submitBtn: HTMLButtonElement;
    private cancelEditBtn: HTMLButtonElement;
    private formSummary: HTMLElement;

    private onSave: (data: CategoryFormData, editId: number | null) => void;
    private onDelete: (id: number) => void;

    constructor(
        onSave: (data: CategoryFormData, editId: number | null) => void,
        onDelete: (id: number) => void,
    ) {
        this.onSave = onSave;
        this.onDelete = onDelete;

        this.tableBody = document.querySelector("#category-table-body")!;
        this.form = document.querySelector("#category-form")!;
        this.nameInput = document.querySelector("#category-form input[name='name']")!;
        this.descriptionInput = document.querySelector("#category-form input[name='description']")!;
        this.editIdInput = document.querySelector("#category-form input[name='edit-id']")!;
        this.messageDiv = document.querySelector("#category-message")!;
        this.submitBtn = document.querySelector("#category-submit-btn")!;
        this.cancelEditBtn = document.querySelector("#category-cancel-edit")!;
        this.formSummary = document.querySelector("#category-form-container summary")!;

        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.cancelEditBtn.addEventListener("click", () => this.cancelEdit());
    }

    renderCategories(categories: Category[]): void {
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
            .map(
                c => `
                <tr data-id="${c.id}">
                    <td><strong>${this.escapeHtml(c.name)}</strong></td>
                    <td>${this.escapeHtml(c.description) || "-"}</td>
                    <td>${(c as any).productCount ?? 0}</td>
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
                </tr>`
            )
            .join("");

        this.bindRowEvents();
    }

    showSuccess(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "success";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }

    showError(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "error";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
            this.messageDiv.className = "";
        }, 5_000);
    }

    populateForm(category: Category): void {
        this.nameInput.value = category.name;
        this.descriptionInput.value = category.description;
        this.editIdInput.value = String(category.id);
        this.submitBtn.textContent = "Update";
        this.cancelEditBtn.style.display = "inline-block";
        this.formSummary.textContent = `Edit Kategori: ${category.name}`;
        this.formSummary.scrollIntoView({ behavior: "smooth" });
    }

    resetForm(): void {
        this.form.reset();
        this.editIdInput.value = "";
        this.submitBtn.textContent = "Simpan";
        this.cancelEditBtn.style.display = "none";
        this.formSummary.textContent = "Tambah Kategori Baru";
    }

    highlightRow(id: number): void {
        const row = this.tableBody.querySelector(`tr[data-id="${id}"]`);
        if (row) {
            row.classList.remove("row-highlight");
            void (row as HTMLElement).offsetWidth;
            row.classList.add("row-highlight");
        }
    }

    private handleSubmit(e: Event): void {
        e.preventDefault();
        const editIdStr = this.editIdInput.value;
        const editId = editIdStr ? Number(editIdStr) : null;
        this.onSave({
            name: this.nameInput.value.trim(),
            description: this.descriptionInput.value.trim(),
        }, editId);
    }

    private cancelEdit(): void {
        this.resetForm();
    }

    private bindRowEvents(): void {
        this.tableBody.querySelectorAll(".btn-cat-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                if (confirm("Yakin hapus kategori ini?")) {
                    this.onDelete(id);
                }
            });
        });

        this.tableBody.querySelectorAll(".btn-cat-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                const row = (e.currentTarget as HTMLElement).closest("tr");
                if (row) {
                    const name = row.querySelector("td:nth-child(1) strong")?.textContent ?? "";
                    const desc = row.querySelector("td:nth-child(2)")?.textContent ?? "";
                    this.populateForm(new Category(id, name, desc === "-" ? "" : desc));
                }
            });
        });
    }

    private escapeHtml(text: string): string {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
