import { User } from "../models/User.js";
/**
 * Service untuk autentikasi user.
 * Password disimpan dalam bentuk SHA-256 hash.
 */
export declare class AuthService {
    private db;
    private currentUser;
    constructor();
    /**
     * Hash password dengan SHA-256.
     */
    hashPassword(plain: string): string;
    /**
     * Verifikasi plain password terhadap hash.
     */
    verifyPassword(plain: string, hash: string): boolean;
    /**
     * Login user dengan username dan password.
     * @throws ValidationError jika credentials tidak valid
     */
    login(username: string, password: string): User;
    /**
     * Logout — reset current user.
     */
    logout(): void;
    /**
     * Ambil user yang sedang login.
     */
    getCurrentUser(): User | null;
    /**
     * Cek apakah sudah ada user yang login.
     */
    isLoggedIn(): boolean;
}
//# sourceMappingURL=AuthService.d.ts.map