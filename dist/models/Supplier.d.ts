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
export declare class Supplier extends BaseModel implements Displayable {
    private _name;
    private _contact;
    private _email;
    private _address;
    private _isActive;
    constructor(id: number, name: string, contact: string, email?: string, address?: string);
    get name(): string;
    get contact(): string;
    get email(): string;
    get address(): string;
    get isActive(): boolean;
    set name(value: string);
    set contact(value: string);
    set email(value: string);
    deactivate(): void;
    activate(): void;
    toDisplayString(): string;
    toDetailString(): string;
    validate(): boolean;
    static fromRow(row: SupplierRow): Supplier;
}
//# sourceMappingURL=Supplier.d.ts.map