import { User } from "./User.js";

export class Cashier extends User {
    private static ALLOWED_FEATURES: string[] = [
        "transaction",
        "view_products",
        "view_categories"
    ];

    constructor(id: number, username: string, password: string, fullName: string) {
        super(id, username, password, fullName);
    }

    override getRole(): string {
        return "CASHIER";
    }

    override hasAccess(feature: string): boolean {
        return Cashier.ALLOWED_FEATURES.includes(feature);
    }

    override getPermissionList(): string[] {
        return Cashier.ALLOWED_FEATURES;
    }
}