import { BaseModel } from "./BaseModel.js";
export class User extends BaseModel {
    _username;
    _password;
    _fullName;
    _isActive = true;
    constructor(id, username, password, fullName) {
        super(id);
        if (username.trim().length < 3)
            throw new Error("Username minimal 3 karakter");
        if (password.length < 6)
            throw new Error("Password minimal 6 karakter");
        if (fullName.trim().length === 0)
            throw new Error("Nama lengkap tidak boleh kosong");
        this._username = username.trim().toLowerCase();
        this._password = password;
        this._fullName = fullName.trim();
    }
    get username() { return this._username; }
    get fullName() { return this._fullName; }
    get isActive() { return this._isActive; }
    set fullName(value) {
        if (value.trim().length === 0)
            throw new Error("Nama lengkap tidak boleh kosong");
        this._fullName = value.trim();
    }
    verifyPassword(inputPassword) {
        return this._password === inputPassword;
    }
    changePassword(oldPassword, newPassword) {
        if (!this.verifyPassword(oldPassword))
            throw new Error("Password lama salah");
        if (newPassword.length < 6)
            throw new Error("Password baru minimal 6 karakter");
        if (oldPassword === newPassword)
            throw new Error("Password baru harus berbeda");
        this._password = newPassword;
    }
    deactivate() { this._isActive = false; }
    validate() {
        return this._username.length >= 3 && this._password.length >= 6 && this._fullName.length > 0;
    }
    getRole() { return "USER"; }
    getPermissionList() { return []; }
    hasAccess(_feature) { return false; }
    toString() {
        const status = this._isActive ? "Active" : "Inactive";
        return `[${this.getRole()}#${this.id}] ${this._username} (${this._fullName}) | ${status}`;
    }
}
//# sourceMappingURL=User.js.map