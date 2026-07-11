import { User } from "./User.js";

export class Supervisor extends User {
    private static ALLOWED_FEATURES: string[] = [
        "transaction",
        "view_products",
        "view_categories",
        "view_reports"
    ];

    constructor(id: number, username: string, password: string, fullName: string) {
        super(id, username, password, fullName);
    }

    override getRole(): string {
        return "SUPERVISOR";
    }

    override hasAccess(feature: string): boolean {
        if (feature === "manage_users") return false;
        return Supervisor.ALLOWED_FEATURES.includes(feature);
    }

    override getPermissionList(): string[] {
        return Supervisor.ALLOWED_FEATURES;
    }

    override toString(): string {
        const status = this.isActive ? "Active" : "Inactive";
        return `[SUPER ADMIN#${this.id}] ${this.username} (${this.fullName}) | ${status}`;
    }
}