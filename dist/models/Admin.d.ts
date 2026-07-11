import { User } from "./User.js";
export declare class Admin extends User {
    constructor(id: number, username: string, password: string, fullName: string);
    getRole(): string;
    hasAccess(_feature: string): boolean;
    getPermissionList(): string[];
    validate(): boolean;
    toString(): string;
}
//# sourceMappingURL=Admin.d.ts.map