import { User } from "./User.js";
export class Admin extends User {
    constructor(id, username, password, fullName) {
        super(id, username, password, fullName);
    }
    getRole() {
        return "ADMIN";
    }
    hasAccess(_feature) {
        return true;
    }
    getPermissionList() {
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
    validate() {
        return super.validate();
    }
    toString() {
        const status = this.isActive ? "Active" : "Inactive";
        return `[SUPER ADMIN#${this.id}] ${this.username} (${this.fullName}) | ${status}`;
    }
}
//# sourceMappingURL=Admin.js.map