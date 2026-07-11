import { DashboardController } from "./controllers/DashboardController.js";
import { ProductController } from "./controllers/ProductController.js";
import { CategoryController } from "./controllers/CategoryController.js";
import { TransactionController } from "./controllers/TransactionController.js";
import { ReportController } from "./controllers/ReportController.js";
import { UserController } from "./controllers/UserController.js";
import { AuthController, setupLoginForm, setupLogoutButton, updateUserInfo } from "./controllers/AuthController.js";

// ========================
// AUTH CHECK
// ========================

if (!AuthController.isLoggedIn()) {
    const mainContent = document.querySelector("#main-content")!;
    const sidebar = document.querySelector(".sidebar") as HTMLElement;
    if (sidebar) sidebar.style.display = "none";

    const response = await fetch("pages/login.html");
    mainContent.innerHTML = await response.text();
    setupLoginForm();
    throw new Error("NOT_LOGGED_IN");
}

// User is logged in — show sidebar
const sidebar = document.querySelector(".sidebar") as HTMLElement;
if (sidebar) sidebar.style.display = "";
updateUserInfo();
setupLogoutButton();

// Show/hide admin-only nav items
const usersLink = document.querySelector('[data-page="users"]') as HTMLElement;
if (usersLink) {
    usersLink.style.display = AuthController.isAdmin() ? "" : "none";
}

// ========================
// NAVIGATION
// ========================

const navLinks = document.querySelectorAll("[data-page]");
const mainContent = document.querySelector("#main-content")!;
let currentController: any = null;

async function navigate(page: string): Promise<void> {
    navLinks.forEach(l => l.classList.remove("active"));
    const activeLink = document.querySelector(`[data-page="${page}"]`);
    if (activeLink) activeLink.classList.add("active");

    currentController = null;

    try {
        const response = await fetch(`pages/${page}.html`);
        if (!response.ok) throw new Error("Not found");
        mainContent.innerHTML = await response.text();
    } catch {
        mainContent.innerHTML = `
            <section>
                <header>
                    <hgroup>
                        <h2>${page.charAt(0).toUpperCase() + page.slice(1)}</h2>
                        <p>Halaman tidak tersedia</p>
                    </hgroup>
                </header>
                <article>
                    <p>Fitur <strong>${page}</strong> sedang dalam pengembangan.</p>
                </article>
            </section>`;
    }

    mainContent.classList.remove("fade-in");
    void (mainContent as HTMLElement).offsetWidth;
    mainContent.classList.add("fade-in");

    switch (page) {
        case "dashboard":
            await initDashboard();
            break;
        case "products":
            await initProducts();
            break;
        case "categories":
            await initCategories();
            break;
        case "transactions":
            await initTransactions();
            break;
        case "reports":
            await initReports();
            break;
        case "users":
            await initUsers();
            break;
        case "suppliers":
            await initSuppliers();
            break;
        case "purchase-orders":
            await initPurchaseOrders();
            break;
        case "stock-movements":
            await initStockMovements();
            break;
    }
}

// ========================
// PAGE INITIALIZERS
// ========================

async function initDashboard(): Promise<void> {
    const ctrl = new DashboardController();
    currentController = ctrl;
    await ctrl.init();
}

async function initProducts(): Promise<void> {
    const ctrl = new ProductController();
    currentController = ctrl;
    await ctrl.init();
}

async function initCategories(): Promise<void> {
    const ctrl = new CategoryController();
    currentController = ctrl;
    await ctrl.init();
}

async function initTransactions(): Promise<void> {
    const ctrl = new TransactionController();
    currentController = ctrl;
    await ctrl.init();
}

async function initReports(): Promise<void> {
    const ctrl = new ReportController();
    currentController = ctrl;
    await ctrl.init();
}

async function initUsers(): Promise<void> {
    const ctrl = new UserController();
    currentController = ctrl;
    await ctrl.init();
}

async function initSuppliers(): Promise<void> {
    try {
        const { SupplierController } = await import("./controllers/SupplierController.js");
        const ctrl = new SupplierController();
        currentController = ctrl;
        await ctrl.init();
    } catch (e) {
        console.error("Suppliers page error:", e);
    }
}

async function initPurchaseOrders(): Promise<void> {
    try {
        const { PurchaseOrderController } = await import("./controllers/PurchaseOrderController.js");
        const ctrl = new PurchaseOrderController();
        currentController = ctrl;
        await ctrl.init();
    } catch (e) {
        console.error("PO page error:", e);
    }
}

async function initStockMovements(): Promise<void> {
    try {
        const { StockMovementController } = await import("./controllers/StockMovementController.js");
        const ctrl = new StockMovementController();
        currentController = ctrl;
        await ctrl.init();
    } catch (e) {
        console.error("Stock movements page error:", e);
    }
}

// ========================
// SIDEBAR TOGGLE (mobile)
// ========================

const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebarOverlay = document.querySelector("#sidebar-overlay");
const sidebarEl = document.querySelector("#sidebar");

function closeSidebar(): void {
    sidebarEl?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
}

if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
        sidebarEl?.classList.toggle("open");
        sidebarOverlay?.classList.toggle("show");
    });
}

if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", closeSidebar);
}

// Close sidebar when navigating (mobile)
navLinks.forEach(link => {
    link.addEventListener("click", closeSidebar);
});

// ========================
// DARK MODE TOGGLE
// ========================

const DARK_MODE_KEY = "mini_pos_dark_mode";
const darkModeCb = document.querySelector("#dark-mode-checkbox") as HTMLInputElement;

function applyDarkMode(enabled: boolean): void {
    document.documentElement.setAttribute("data-theme", enabled ? "dark" : "light");
    if (darkModeCb) darkModeCb.checked = enabled;
    localStorage.setItem(DARK_MODE_KEY, enabled ? "1" : "0");
}

if (darkModeCb) {
    const saved = localStorage.getItem(DARK_MODE_KEY);
    if (saved !== null) {
        applyDarkMode(saved === "1");
    } else {
        const isInitiallyChecked = darkModeCb.checked;
        document.documentElement.setAttribute("data-theme", isInitiallyChecked ? "dark" : "light");
    }

    darkModeCb.addEventListener("change", () => {
        applyDarkMode(darkModeCb.checked);
    });
}

// ========================
// INIT
// ========================

navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const page = (e.currentTarget as HTMLElement).dataset.page!;
        navigate(page);
    });
});

navigate("dashboard");
