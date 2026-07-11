import { BaseModel } from "./BaseModel.js";
import type { Displayable } from "../interfaces/Displayable.js";
export declare class Category extends BaseModel implements Displayable {
    private _name;
    private _description;
    constructor(id: number, name: string, description?: string);
    get name(): string;
    get description(): string;
    set name(value: string);
    set description(value: string);
    toString(): string;
    validate(): boolean;
    toDisplayString(): string;
    toDetailString(): string;
}
//# sourceMappingURL=Category.d.ts.map