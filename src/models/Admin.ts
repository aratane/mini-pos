import { User } from "./User.js";

export class Admin extends User {
    constructor(id: number, username: string, password: string, fullName: string) {
        super(id, username, password, fullName);
    }

    override getRole(): string {
        return "ADMIN";
    }

    override hasAccess(_feature: string): boolean {
        return true;
    }

    override getPermissionList(): string[] {
        return [
            "transaction",
            "view_products",
            "manage_products",
            "view_categories",
            "manage_categories",
            "view_reports",
            "manage_users",
            "manage_transactions"
        ];
    }

    override validate(): boolean {
        return super.validate();
    }

    override toString(): string {
        const status = this.isActive ? "Active" : "Inactive";
        return `[SUPER ADMIN#${this.id}] ${this.username} (${this.fullName}) | ${status}`;
    }
}