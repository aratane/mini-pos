import { Supplier } from "../models/Supplier.js";

export interface SupplierFormData {
    name: string;
    contact: string;
    email?: string;
    address?: string;
}

export class SupplierView {
    private tableBody: HTMLTableSectionElement;
    private form: HTMLFormElement;
    private searchInput: HTMLInputElement;
    private nameInput: HTMLInputElement;
    private contactInput: HTMLInputElement;
    private emailInput: HTMLInputElement;
    private addressInput: HTMLTextAreaElement;
    private editIdInput: HTMLInputElement;
    private messageDiv: HTMLElement;
    private submitBtn: HTMLButtonElement;
    private cancelEditBtn: HTMLButtonElement;
    private formSummary: HTMLElement;

    private onSave: (data: SupplierFormData, editId: number | null) => void;
    private onDelete: (id: number) => void;
    private onSearch: (keyword: string) => void;

    constructor(
        onSave: (data: SupplierFormData, editId: number | null) => void,
        onDelete: (id: number) => void,
        onSearch: (keyword: string) => void,
    ) {
        this.onSave = onSave;
        this.onDelete = onDelete;
        this.onSearch = onSearch;

        this.tableBody = document.querySelector("#supplier-table-body")!;
        this.form = document.querySelector("#supplier-form")!;
        this.searchInput = document.querySelector("#supplier-search")!;
        this.nameInput = document.querySelector("#supplier-form input[name='name']")!;
        this.contactInput = document.querySelector("#supplier-form input[name='contact']")!;
        this.emailInput = document.querySelector("#supplier-form input[name='email']")!;
        this.addressInput = document.querySelector("#supplier-form textarea[name='address']")!;
        this.editIdInput = document.querySelector("#supplier-form input[name='edit-id']")!;
        this.messageDiv = document.querySelector("#supplier-message")!;
        this.submitBtn = document.querySelector("#supplier-submit-btn")!;
        this.cancelEditBtn = document.querySelector("#supplier-cancel-edit")!;
        this.formSummary = document.querySelector("#supplier-form-container summary")!;

        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.searchInput.addEventListener("input", () => {
            this.onSearch(this.searchInput.value);
        });
        this.cancelEditBtn.addEventListener("click", () => this.cancelEdit());
    }

    renderSuppliers(suppliers: Supplier[]): void {
        if (suppliers.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center;">
                        Belum ada supplier
                    </td>
                </tr>`;
            return;
        }

        this.tableBody.innerHTML = suppliers
            .map(
                s => `
                <tr data-id="${s.id}">
                    <td><strong>${this.escapeHtml(s.name)}</strong></td>
                    <td>${this.escapeHtml(s.contact)}</td>
                    <td>${s.email ? this.escapeHtml(s.email) : "-"}</td>
                    <td>${s.address ? this.escapeHtml(s.address) : "-"}</td>
                    <td>${(s as any).isActive ? "Aktif" : "Nonaktif"}</td>
                    <td>
                        <div class="grid" style="gap: 0.5rem;">
                            <button class="btn-supplier-edit outline" data-id="${s.id}" style="margin:0;">
                                Edit
                            </button>
                            <button class="btn-supplier-delete outline secondary" data-id="${s.id}" style="margin:0;">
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

    populateForm(supplier: Supplier): void {
        this.nameInput.value = supplier.name;
        this.contactInput.value = supplier.contact;
        this.emailInput.value = supplier.email;
        this.addressInput.value = supplier.address;
        this.editIdInput.value = String(supplier.id);
        this.submitBtn.textContent = "Update";
        this.cancelEditBtn.style.display = "inline-block";
        this.formSummary.textContent = `Edit Supplier: ${supplier.name}`;
        this.formSummary.scrollIntoView({ behavior: "smooth" });
    }

    resetForm(): void {
        this.form.reset();
        this.editIdInput.value = "";
        this.submitBtn.textContent = "Simpan";
        this.cancelEditBtn.style.display = "none";
        this.formSummary.textContent = "Tambah Supplier Baru";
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
            contact: this.contactInput.value.trim(),
            email: this.emailInput.value.trim() || "",
            address: this.addressInput.value.trim() || "",
        }, editId);
    }

    private cancelEdit(): void {
        this.resetForm();
    }

    private bindRowEvents(): void {
        this.tableBody.querySelectorAll(".btn-supplier-delete").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                if (confirm("Yakin hapus supplier ini?")) {
                    this.onDelete(id);
                }
            });
        });

        this.tableBody.querySelectorAll(".btn-supplier-edit").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = Number((e.currentTarget as HTMLElement).dataset.id);
                const row = (e.currentTarget as HTMLElement).closest("tr");
                if (row) {
                    const name = row.querySelector("td:nth-child(1) strong")?.textContent ?? "";
                    const contact = row.querySelector("td:nth-child(2)")?.textContent ?? "";
                    const email = row.querySelector("td:nth-child(3)")?.textContent ?? "";
                    const address = row.querySelector("td:nth-child(4)")?.textContent ?? "";
                    this.populateForm(new Supplier(
                        id,
                        name,
                        contact,
                        email === "-" ? "" : email,
                        address === "-" ? "" : address,
                    ));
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
