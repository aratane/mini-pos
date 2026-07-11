import { BaseModel } from "./BaseModel.js";
import type { Displayable } from "../interfaces/Displayable.js";

export interface SupplierRow {
    id: number;
    name: string;
    contact: string;
    email: string;
    address: string;
    is_active: number;
    created_at: string;
}

export class Supplier extends BaseModel implements Displayable {
    private _name: string;
    private _contact: string;
    private _email: string;
    private _address: string;
    private _isActive: boolean;

    constructor(id: number, name: string, contact: string, email?: string, address?: string) {
        super(id);
        if (name.trim().length < 3) throw new Error("Nama supplier minimal 3 karakter");
        if (contact.trim().length === 0) throw new Error("Kontak supplier tidak boleh kosong");
        this._name = name.trim();
        this._contact = contact.trim();
        this._email = (email ?? "").trim();
        this._address = (address ?? "").trim();
        this._isActive = true;
    }

    get name(): string { return this._name; }
    get contact(): string { return this._contact; }
    get email(): string { return this._email; }
    get address(): string { return this._address; }
    get isActive(): boolean { return this._isActive; }

    set name(value: string) {
        if (value.trim().length < 3) throw new Error("Nama supplier minimal 3 karakter");
        this._name = value.trim();
    }

    set contact(value: string) {
        if (value.trim().length === 0) throw new Error("Kontak supplier tidak boleh kosong");
        this._contact = value.trim();
    }

    set email(value: string) {
        this._email = value.trim();
    }

    deactivate(): void { this._isActive = false; }
    activate(): void { this._isActive = true; }

    toDisplayString(): string {
        return this._name;
    }

    toDetailString(): string {
        return `${this._name}\nKontak: ${this._contact}\nEmail: ${this._email || "-"}\nAlamat: ${this._address || "-"}`;
    }

    validate(): boolean {
        return this._name.length >= 3 && this._contact.length > 0;
    }

    static fromRow(row: SupplierRow): Supplier {
        const s = new Supplier(row.id, row.name, row.contact, row.email, row.address);
        if (!row.is_active) s.deactivate();
        return s;
    }
}