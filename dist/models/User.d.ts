import { BaseModel } from "./BaseModel.js";
export declare class User extends BaseModel {
    private _username;
    private _password;
    private _fullName;
    private _isActive;
    constructor(id: number, username: string, password: string, fullName: string);
    get username(): string;
    get fullName(): string;
    get isActive(): boolean;
    set fullName(value: string);
    verifyPassword(inputPassword: string): boolean;
    changePassword(oldPassword: string, newPassword: string): void;
    deactivate(): void;
    validate(): boolean;
    getRole(): string;
    getPermissionList(): string[];
    hasAccess(_feature: string): boolean;
    toString(): string;
}
//# sourceMappingURL=User.d.ts.map