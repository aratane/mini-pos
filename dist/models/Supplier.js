import { BaseModel } from "./BaseModel.js";
export class Supplier extends BaseModel {
    _name;
    _contact;
    _email;
    _address;
    _isActive;
    constructor(id, name, contact, email, address) {
        super(id);
        if (name.trim().length < 3)
            throw new Error("Nama supplier minimal 3 karakter");
        if (contact.trim().length === 0)
            throw new Error("Kontak supplier tidak boleh kosong");
        this._name = name.trim();
        this._contact = contact.trim();
        this._email = (email ?? "").trim();
        this._address = (address ?? "").trim();
        this._isActive = true;
    }
    get name() { return this._name; }
    get contact() { return this._contact; }
    get email() { return this._email; }
    get address() { return this._address; }
    get isActive() { return this._isActive; }
    set name(value) {
        if (value.trim().length < 3)
            throw new Error("Nama supplier minimal 3 karakter");
        this._name = value.trim();
    }
    set contact(value) {
        if (value.trim().length === 0)
            throw new Error("Kontak supplier tidak boleh kosong");
        this._contact = value.trim();
    }
    set email(value) {
        this._email = value.trim();
    }
    deactivate() { this._isActive = false; }
    activate() { this._isActive = true; }
    toDisplayString() {
        return this._name;
    }
    toDetailString() {
        return `${this._name}\nKontak: ${this._contact}\nEmail: ${this._email || "-"}\nAlamat: ${this._address || "-"}`;
    }
    validate() {
        return this._name.length >= 3 && this._contact.length > 0;
    }
    static fromRow(row) {
        const s = new Supplier(row.id, row.name, row.contact, row.email, row.address);
        if (!row.is_active)
            s.deactivate();
        return s;
    }
}
//# sourceMappingURL=Supplier.js.map