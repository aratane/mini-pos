import { BrowserAPI } from "../utils/BrowserAPI.js";
import { UserView } from "../views/UserView.js";
const API = new BrowserAPI();
export class UserController {
    view;
    constructor() {
        this.view = new UserView();
    }
    async init() {
        await this.loadUsers();
        this.view.onSubmit(async (data) => {
            try {
                if (data.id) {
                    const updateData = { fullName: data.fullName };
                    if (data.password && data.password.length >= 6) {
                        updateData.password = data.password;
                    }
                    const res = await API.userUpdate(data.id, updateData);
                    if (!res.success)
                        throw new Error(res.error);
                }
                else {
                    if (!data.password || data.password.length < 6) {
                        throw new Error("Password minimal 6 karakter");
                    }
                    const res = await API.userCreate({
                        username: data.username,
                        password: data.password,
                        fullName: data.fullName,
                        role: data.role,
                    });
                    if (!res.success)
                        throw new Error(res.error);
                }
                this.view.resetForm();
                await this.loadUsers();
            }
            catch (err) {
                alert("Error: " + err.message);
            }
        });
        this.view.onEdit(async (id) => {
            const res = await API.userGetAll();
            if (res.success) {
                const user = res.data.find((u) => u.id === id);
                if (user)
                    this.view.populateForm(user);
            }
        });
        this.view.onDelete(async (id) => {
            if (!confirm("Nonaktifkan user ini?"))
                return;
            try {
                const res = await API.userDelete(id);
                if (!res.success)
                    throw new Error(res.error);
                await this.loadUsers();
            }
            catch (err) {
                alert("Error: " + err.message);
            }
        });
        this.view.onCancel(() => this.view.resetForm());
    }
    async loadUsers() {
        try {
            const res = await API.userGetAll();
            if (res.success) {
                this.view.renderUsers(res.data);
            }
            else if (res.error) {
                this.view.renderUsers([]);
                console.warn("[UserController] Gagal load users:", res.error);
            }
        }
        catch (err) {
            console.warn("[UserController] Error load users:", err);
        }
    }
}
//# sourceMappingURL=UserController.js.map