interface UserData {
    id: number;
    username: string;
    fullName: string;
    role: string;
    isActive: boolean;
}

export class UserView {
    private tableBody: HTMLElement;
    private form: HTMLFormElement;
    private idInput: HTMLInputElement;
    private usernameInput: HTMLInputElement;
    private passwordInput: HTMLInputElement;
    private fullNameInput: HTMLInputElement;
    private roleSelect: HTMLSelectElement;
    private formTitle: HTMLElement;
    private cancelBtn: HTMLElement;

    constructor() {
        this.tableBody = document.querySelector("#user-table tbody")!;
        this.form = document.querySelector("#user-form") as HTMLFormElement;
        this.idInput = document.querySelector("#user-id") as HTMLInputElement;
        this.usernameInput = document.querySelector("#user-username") as HTMLInputElement;
        this.passwordInput = document.querySelector("#user-password") as HTMLInputElement;
        this.fullNameInput = document.querySelector("#user-fullname") as HTMLInputElement;
        this.roleSelect = document.querySelector("#user-role") as HTMLSelectElement;
        this.formTitle = document.querySelector("#form-title")!;
        this.cancelBtn = document.querySelector("#btn-cancel")!;
    }

    renderUsers(users: UserData[]): void {
        this.tableBody.innerHTML = users.map(u => `
            <tr>
                <td>${u.username}</td>
                <td>${u.fullName}</td>
                <td>${this.renderRoleBadge(u.role)}</td>
                <td>${u.isActive ? '<span style="color:var(--primary)">Aktif</span>' : '<span style="color:var(--muted-color)">Nonaktif</span>'}</td>
                <td>
                    <button class="outline" data-edit="${u.id}" style="padding:0.25rem 0.75rem">Edit</button>
                    ${u.isActive ? `<button class="outline contrast" data-delete="${u.id}" style="padding:0.25rem 0.75rem">Nonaktifkan</button>` : ''}
                </td>
            </tr>
        `).join("");
    }

    renderRoleBadge(role: string): string {
        const cls = role === "ADMIN" ? "role-badge admin" : "role-badge cashier";
        return `<span class="${cls}">${role}</span>`;
    }

    populateForm(user: UserData): void {
        this.formTitle.textContent = "Edit User";
        this.idInput.value = String(user.id);
        this.usernameInput.value = user.username;
        this.usernameInput.disabled = true;
        this.passwordInput.value = "";
        this.passwordInput.placeholder = "Kosongkan jika tidak diganti";
        this.fullNameInput.value = user.fullName;
        this.roleSelect.value = user.role;
        this.cancelBtn.style.display = "inline";
    }

    resetForm(): void {
        this.formTitle.textContent = "Tambah User";
        this.idInput.value = "";
        this.usernameInput.disabled = false;
        this.passwordInput.value = "";
        this.passwordInput.placeholder = "Minimal 6 karakter";
        this.fullNameInput.value = "";
        this.roleSelect.value = "CASHIER";
        this.cancelBtn.style.display = "none";
        this.form.reset();
    }

    getFormData(): { id: number | null; username: string; password: string; fullName: string; role: string } {
        return {
            id: this.idInput.value ? Number(this.idInput.value) : null,
            username: this.usernameInput.value,
            password: this.passwordInput.value,
            fullName: this.fullNameInput.value,
            role: this.roleSelect.value,
        };
    }

    onEdit(callback: (id: number) => void): void {
        this.tableBody.addEventListener("click", (e) => {
            const target = e.target as HTMLElement;
            const id = target.dataset.edit;
            if (id) callback(Number(id));
        });
    }

    onDelete(callback: (id: number) => void): void {
        this.tableBody.addEventListener("click", (e) => {
            const target = e.target as HTMLElement;
            const id = target.dataset.delete;
            if (id) callback(Number(id));
        });
    }

    onSubmit(callback: (data: ReturnType<UserView["getFormData"]>) => void): void {
        this.form.addEventListener("submit", (e) => {
            e.preventDefault();
            callback(this.getFormData());
        });
    }

    onCancel(callback: () => void): void {
        this.cancelBtn.addEventListener("click", callback);
    }
}
