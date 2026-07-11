import { BaseModel } from "./BaseModel.js";
export class Category extends BaseModel {
    _name;
    _description;
    constructor(id, name, description = "") {
        super(id);
        if (name.trim().length === 0)
            throw new Error("Nama kategori tidak boleh kosong");
        this._name = name.trim();
        this._description = description.trim();
    }
    get name() { return this._name; }
    get description() { return this._description; }
    set name(value) {
        if (value.trim().length === 0)
            throw new Error("Nama kategori tidak boleh kosong");
        this._name = value.trim();
    }
    set description(value) {
        this._description = value.trim();
    }
    toString() {
        return `[Category#${this.id}] ${this._name}`;
    }
    validate() {
        return this._name.length > 0;
    }
    toDisplayString() {
        return this._name;
    }
    toDetailString() {
        return `Kategori: ${this._name}\nDeskripsi: ${this._description || "-"}`;
    }
}
//# sourceMappingURL=Category.js.map