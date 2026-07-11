interface UserSession {
    id: number;
    username: string;
    fullName: string;
    role: string;
}
export declare class AuthController {
    static getSession(): UserSession | null;
    static isLoggedIn(): boolean;
    static isAdmin(): boolean;
    static login(username: string, password: string): Promise<boolean>;
    static logout(): void;
}
export declare function setupLoginForm(): void;
export declare function setupLogoutButton(): void;
export declare function updateUserInfo(): void;
export {};
//# sourceMappingURL=AuthController.d.ts.map