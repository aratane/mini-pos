import { User } from "./User.js";
export declare class Supervisor extends User {
    private static ALLOWED_FEATURES;
    constructor(id: number, username: string, password: string, fullName: string);
    getRole(): string;
    hasAccess(feature: string): boolean;
    getPermissionList(): string[];
    toString(): string;
}
//# sourceMappingURL=Supervisor.d.ts.map