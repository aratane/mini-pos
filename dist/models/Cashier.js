import { User } from "./User.js";
export class Cashier extends User {
    static ALLOWED_FEATURES = [
        "transaction",
        "view_products",
        "view_categories"
    ];
    constructor(id, username, password, fullName) {
        super(id, username, password, fullName);
    }
    getRole() {
        return "CASHIER";
    }
    hasAccess(feature) {
        return Cashier.ALLOWED_FEATURES.includes(feature);
    }
    getPermissionList() {
        return Cashier.ALLOWED_FEATURES;
    }
}
//# sourceMappingURL=Cashier.js.map