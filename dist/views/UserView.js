export class UserView {
    tableBody;
    form;
    idInput;
    usernameInput;
    passwordInput;
    fullNameInput;
    roleSelect;
    formTitle;
    cancelBtn;
    constructor() {
        this.tableBody = document.querySelector("#user-table tbody");
        this.form = document.querySelector("#user-form");
        this.idInput = document.querySelector("#user-id");
        this.usernameInput = document.querySelector("#user-username");
        this.passwordInput = document.querySelector("#user-password");
        this.fullNameInput = document.querySelector("#user-fullname");
        this.roleSelect = document.querySelector("#user-role");
        this.formTitle = document.querySelector("#form-title");
        this.cancelBtn = document.querySelector("#btn-cancel");
    }
    renderUsers(users) {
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
    renderRoleBadge(role) {
        const cls = role === "ADMIN" ? "role-badge admin" : "role-badge cashier";
        return `<span class="${cls}">${role}</span>`;
    }
    populateForm(user) {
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
    resetForm() {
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
    getFormData() {
        return {
            id: this.idInput.value ? Number(this.idInput.value) : null,
            username: this.usernameInput.value,
            password: this.passwordInput.value,
            fullName: this.fullNameInput.value,
            role: this.roleSelect.value,
        };
    }
    onEdit(callback) {
        this.tableBody.addEventListener("click", (e) => {
            const target = e.target;
            const id = target.dataset.edit;
            if (id)
                callback(Number(id));
        });
    }
    onDelete(callback) {
        this.tableBody.addEventListener("click", (e) => {
            const target = e.target;
            const id = target.dataset.delete;
            if (id)
                callback(Number(id));
        });
    }
    onSubmit(callback) {
        this.form.addEventListener("submit", (e) => {
            e.preventDefault();
            callback(this.getFormData());
        });
    }
    onCancel(callback) {
        this.cancelBtn.addEventListener("click", callback);
    }
}
//# sourceMappingURL=UserView.js.map