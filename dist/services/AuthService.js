import { createHash } from "crypto";
import { User } from "../models/User.js";
import { ValidationError } from "../errors/AppError.js";
import { DatabaseConnection } from "../database/connection.js";
/**
 * Service untuk autentikasi user.
 * Password disimpan dalam bentuk SHA-256 hash.
 */
export class AuthService {
    db;
    currentUser = null;
    constructor() {
        this.db = DatabaseConnection.getInstance();
    }
    /**
     * Hash password dengan SHA-256.
     */
    hashPassword(plain) {
        return createHash("sha256").update(plain).digest("hex");
    }
    /**
     * Verifikasi plain password terhadap hash.
     */
    verifyPassword(plain, hash) {
        return this.hashPassword(plain) === hash;
    }
    /**
     * Login user dengan username dan password.
     * @throws ValidationError jika credentials tidak valid
     */
    login(username, password) {
        if (!username || !password) {
            throw new ValidationError("Username dan password harus diisi");
        }
        const row = this.db
            .prepare("SELECT * FROM users WHERE username = ? AND is_active = 1")
            .get(username.toLowerCase().trim());
        if (!row) {
            throw new ValidationError("Username atau password salah");
        }
        if (!this.verifyPassword(password, row.password)) {
            throw new ValidationError("Username atau password salah");
        }
        const user = new User(row.id, row.username, row.password, row.full_name);
        this.currentUser = user;
        return user;
    }
    /**
     * Logout — reset current user.
     */
    logout() {
        this.currentUser = null;
    }
    /**
     * Ambil user yang sedang login.
     */
    getCurrentUser() {
        return this.currentUser;
    }
    /**
     * Cek apakah sudah ada user yang login.
     */
    isLoggedIn() {
        return this.currentUser !== null;
    }
}
//# sourceMappingURL=AuthService.js.map