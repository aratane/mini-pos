import { BaseModel } from "./BaseModel.js";

export class User extends BaseModel {
    private _username: string;
    private _password: string;
    private _fullName: string;
    private _isActive: boolean = true;

    constructor(id: number, username: string, password: string, fullName: string) {
        super(id);
        if (username.trim().length < 3) throw new Error("Username minimal 3 karakter");
        if (password.length < 6) throw new Error("Password minimal 6 karakter");
        if (fullName.trim().length === 0) throw new Error("Nama lengkap tidak boleh kosong");
        
        this._username = username.trim().toLowerCase();
        this._password = password;
        this._fullName = fullName.trim();
    }

    get username(): string { return this._username; }
    get fullName(): string { return this._fullName; }
    get isActive(): boolean { return this._isActive; }

    set fullName(value: string) {
        if (value.trim().length === 0) throw new Error("Nama lengkap tidak boleh kosong");
        this._fullName = value.trim();
    }

    verifyPassword(inputPassword: string): boolean {
        return this._password === inputPassword;
    }

    changePassword(oldPassword: string, newPassword: string): void {
        if (!this.verifyPassword(oldPassword)) throw new Error("Password lama salah");
        if (newPassword.length < 6) throw new Error("Password baru minimal 6 karakter");
        if (oldPassword === newPassword) throw new Error("Password baru harus berbeda");
        this._password = newPassword;
    }

    deactivate(): void { this._isActive = false; }

    validate(): boolean {
        return this._username.length >= 3 && this._password.length >= 6 && this._fullName.length > 0;
    }

    getRole(): string { return "USER"; }

    getPermissionList(): string[] { return []; }

    hasAccess(_feature: string): boolean { return false; }

    override toString(): string {
        const status = this._isActive ? "Active" : "Inactive";
        return `[${this.getRole()}#${this.id}] ${this._username} (${this._fullName}) | ${status}`;
    }
}