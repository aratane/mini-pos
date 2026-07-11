import { BrowserAPI } from "../utils/BrowserAPI.js";

const API = new BrowserAPI();
const STORAGE_KEY = "mini_pos_user";

interface UserSession {
    id: number;
    username: string;
    fullName: string;
    role: string;
}

export class AuthController {
    static getSession(): UserSession | null {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    }

    static isLoggedIn(): boolean {
        return sessionStorage.getItem(STORAGE_KEY) !== null;
    }

    static isAdmin(): boolean {
        const user = AuthController.getSession();
        return user?.role === "ADMIN";
    }

    static async login(username: string, password: string): Promise<boolean> {
        const res = await API.authLogin(username, password);
        if (res.success) {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
            return true;
        }
        throw new Error(res.error || "Login gagal");
    }

    static logout(): void {
        sessionStorage.removeItem(STORAGE_KEY);
    }
}

export function setupLoginForm(): void {
    const form = document.querySelector("#login-form");
    if (!form) return;
    const errorEl = document.querySelector("#login-error") as HTMLElement;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (errorEl) errorEl.style.display = "none";

        const username = (document.querySelector("#login-username") as HTMLInputElement).value;
        const password = (document.querySelector("#login-password") as HTMLInputElement).value;
        const btn = document.querySelector("#btn-login") as HTMLButtonElement;
        btn.disabled = true;
        btn.textContent = "Memproses...";

        try {
            const res = await fetch("http://localhost:3000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            const result = await res.json();
            if (result.success) {
                sessionStorage.setItem("mini_pos_user", JSON.stringify(result.data));
                window.location.reload();
            } else {
                if (errorEl) {
                    errorEl.textContent = result.error || "Login gagal";
                    errorEl.style.display = "block";
                }
            }
        } catch {
            if (errorEl) {
                errorEl.textContent = "Gagal terhubung ke server. Pastikan server berjalan di port 3000.";
                errorEl.style.display = "block";
            }
        } finally {
            btn.disabled = false;
            btn.textContent = "Login";
        }
    });
}

export function setupLogoutButton(): void {
    const btn = document.querySelector("#btn-logout");
    if (btn) {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            AuthController.logout();
            window.location.reload();
        });
    }
}

export function updateUserInfo(): void {
    const user = AuthController.getSession();
    const el = document.querySelector("#user-info");
    if (el && user) {
        el.textContent = `${user.role}: ${user.fullName}`;
    }
}
