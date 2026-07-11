import { User } from "./User.js";
export class Supervisor extends User {
    static ALLOWED_FEATURES = [
        "transaction",
        "view_products",
        "view_categories",
        "view_reports"
    ];
    constructor(id, username, password, fullName) {
        super(id, username, password, fullName);
    }
    getRole() {
        return "SUPERVISOR";
    }
    hasAccess(feature) {
        if (feature === "manage_users")
            return false;
        return Supervisor.ALLOWED_FEATURES.includes(feature);
    }
    getPermissionList() {
        return Supervisor.ALLOWED_FEATURES;
    }
    toString() {
        const status = this.isActive ? "Active" : "Inactive";
        return `[SUPER ADMIN#${this.id}] ${this.username} (${this.fullName}) | ${status}`;
    }
}
//# sourceMappingURL=Supervisor.js.map