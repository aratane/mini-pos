import process from "process";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import { DatabaseConnection, sqlJsInit } from "./database/connection.js";
import { ProductRepository } from "./repositories/ProductRepository.js";
import { CategoryRepository } from "./repositories/CategoryRepository.js";
import { TransactionRepository } from "./repositories/TransactionRepository.js";
import { UserRepository } from "./repositories/UserRepository.js";
import { ProductService } from "./services/ProductService.js";
import { TransactionService } from "./services/TransactionService.js";
import { InventoryService } from "./services/InventoryService.js";
import { StockMovementRepository } from "./repositories/StockMovementRepository.js";
import { PurchaseOrderRepository } from "./repositories/PurchaseOrderRepository.js";
import { LowStockAlertObserver } from "./observers/LowStockAlertObserver.js";
import { AutoPurchaseObserver } from "./observers/AutoPurchaseObserver.js";
import { SupplierRepository } from "./repositories/SupplierRepository.js";
import { StockValuationService } from "./services/StockValuationService.js";
import { SupplierPerformanceService } from "./services/SupplierPerformanceService.js";
import { SupplierService } from "./services/SupplierService.js";
import { AuthService } from "./services/AuthService.js";
import { PaymentFactory } from "./strategies/PaymentFactory.js";
import { ValidationError } from "./errors/AppError.js";

// ======================== INIT ========================
await sqlJsInit;
DatabaseConnection.initializeServer();

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files (GUI frontend + compiled JS)
const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");
const publicDir = join(projectRoot, "public");
const distDir = join(projectRoot, "dist");
app.use(express.static(publicDir));
app.use("/dist", express.static(distDir));

// ======================== AUTH MIDDLEWARE ========================

// Middleware sederhana: hanya ADMIN bisa akses /api/users*
function requireAdmin(req: express.Request, _res: express.Response, next: express.NextFunction): void {
    if (req.path.startsWith("/api/users")) {
        const role = req.headers["x-user-role"] as string | undefined;
        if (role !== "ADMIN") {
            _res.status(403).json({
                success: false,
                error: "Akses ditolak. Hanya ADMIN yang dapat mengelola pengguna.",
            });
            return;
        }
    }
    next();
}
app.use(requireAdmin);

// Repositories
const productRepo = new ProductRepository();
const categoryRepo = new CategoryRepository();
const transactionRepo = new TransactionRepository();
const userRepo = new UserRepository();

// Services (Dependency Injection)
const productService = new ProductService(productRepo, categoryRepo);
const authService = new AuthService();

// Inventory service with observers
const stockMovementRepo = new StockMovementRepository();
const poRepo = new PurchaseOrderRepository();
const inventoryService = new InventoryService(productRepo, stockMovementRepo, poRepo);
inventoryService.subscribe(new LowStockAlertObserver(5));
inventoryService.subscribe(new AutoPurchaseObserver(poRepo, 1));

const transactionService = new TransactionService(transactionRepo, productRepo, inventoryService);

// Supplier & Inventory Services
const supplierRepo = new SupplierRepository();
const supplierService = new SupplierService(supplierRepo);
const stockValuationService = new StockValuationService(productRepo, categoryRepo);
const supplierPerformanceService = new SupplierPerformanceService(supplierRepo, poRepo);

// ======================== HELPERS ========================

function mapProduct(p: any) {
    return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        price: p.price,
        stock: p.stock,
        categoryId: p.categoryId,
        description: p.description,
        isActive: p.isActive,
        isLowStock: p.isLowStock,
    };
}

function mapCategory(c: any) {
    return {
        id: c.id,
        name: c.name,
        description: c.description,
    };
}

function mapSupplier(s: any) {
    return {
        id: s.id,
        name: s.name,
        contact: s.contact,
        email: s.email,
        address: s.address,
        isActive: s.isActive,
    };
}

function mapPurchaseOrder(po: any) {
    return {
        id: po.id,
        code: po.code,
        supplierId: po.supplierId,
        status: po.status,
        totalAmount: po.totalAmount,
        notes: po.notes,
        createdBy: po.createdBy,
        receivedBy: po.receivedBy,
        orderedAt: po.orderedAt,
        receivedAt: po.receivedAt,
        createdAt: po.createdAt,
        items: po.items,
    };
}

function mapStockMovement(m: any) {
    return {
        id: m.id,
        productId: m.productId,
        productName: m.productName,
        movementType: m.movementType,
        quantity: m.quantity,
        reason: m.reason,
        referenceId: m.referenceId,
        referenceType: m.referenceType,
        createdBy: m.createdBy,
        stockBefore: m.stockBefore,
        stockAfter: m.stockAfter,
        createdAt: m.createdAt,
    };
}

// ======================== PRODUCT ENDPOINTS ========================

// GET /api/products — semua produk + filter opsional
app.get("/api/products", (req, res) => {
    try {
        const { keyword, categoryId } = req.query;
        let result: any[];

        if (keyword && typeof keyword === "string") {
            result = productService.searchProducts(keyword);
        } else if (categoryId) {
            result = productRepo.findByCategory(Number(categoryId));
        } else {
            result = productService.getAllProducts();
        }

        res.json({ success: true, data: result.map(mapProduct) });
    } catch (error) {
        res.status(500).json({ success: false, error: String(error) });
    }
});

// GET /api/products/low-stock — produk stok rendah
app.get("/api/products/low-stock", (_req, res) => {
    try {
        const result = productService.getLowStockProducts();
        res.json({ success: true, data: result.map(mapProduct) });
    } catch (error) {
        res.status(500).json({ success: false, error: String(error) });
    }
});

// GET /api/products/:id — detail produk
app.get("/api/products/:id", (req, res) => {
    try {
        const result = productService.getProductById(Number(req.params.id));
        res.json({ success: true, data: mapProduct(result) });
    } catch (error: any) {
        const status = error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// POST /api/products — simpan produk baru
app.post("/api/products", (req, res) => {
    try {
        const result = productService.createProduct(req.body);
        res.status(201).json({ success: true, data: mapProduct(result) });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// PUT /api/products/:id — update produk
app.put("/api/products/:id", (req, res) => {
    try {
        const result = productService.updateProduct(Number(req.params.id), req.body);
        res.json({ success: true, data: mapProduct(result) });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// DELETE /api/products/:id — soft delete produk
app.delete("/api/products/:id", (req, res) => {
    try {
        productService.deleteProduct(Number(req.params.id));
        res.json({ success: true, data: null });
    } catch (error: any) {
        const status = error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== CATEGORY ENDPOINTS ========================

// GET /api/categories — semua kategori + jumlah produk
app.get("/api/categories", (_req, res) => {
    try {
        const categories = categoryRepo.findAll();
        const data = categories.map(c => {
            const products = productRepo.findByCategory(c.id);
            return { ...mapCategory(c), productCount: products.length };
        });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: String(error) });
    }
});

// POST /api/categories — simpan kategori baru
app.post("/api/categories", (req, res) => {
    try {
        const result = categoryRepo.create({
            name: req.body.name,
            description: req.body.description,
        });
        res.status(201).json({ success: true, data: { ...mapCategory(result), productCount: 0 } });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// PUT /api/categories/:id — update kategori
app.put("/api/categories/:id", (req, res) => {
    try {
        const result = categoryRepo.update(Number(req.params.id), {
            name: req.body.name,
            description: req.body.description,
        });
        const products = productRepo.findByCategory(result.id);
        res.json({ success: true, data: { ...mapCategory(result), productCount: products.length } });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// DELETE /api/categories/:id — hapus kategori
app.delete("/api/categories/:id", (req, res) => {
    try {
        categoryRepo.delete(Number(req.params.id));
        res.json({ success: true, data: null });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 404;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== TRANSACTION ENDPOINTS ========================

// POST /api/transactions/process — proses checkout + potong stok atomik
// Menggunakan TransactionService.checkout() yang mengorkestrasikan
// validasi → PaymentFactory → simpan transaksi → update stok
app.post("/api/transactions/process", (req, res) => {
    try {
        const { userId, items, payment } = req.body;

        if (!userId) throw new ValidationError("User ID diperlukan");
        if (!items || !Array.isArray(items) || items.length === 0) {
            throw new ValidationError("Minimal satu item diperlukan");
        }
        if (!payment || !payment.type) {
            throw new ValidationError("Metode pembayaran diperlukan");
        }

        // Delegasikan seluruh logika ke TransactionService
        const strategy = PaymentFactory.create(payment);
        const transaction = transactionService.checkout(userId, items, strategy);

        res.status(201).json({
            success: true,
            data: {
                id: transaction.id,
                code: transaction.code,
                userId: transaction.userId,
                items: transaction.items,
                totalAmount: transaction.totalAmount,
                paymentMethod: transaction.paymentMethod,
                status: transaction.status,
                transactionDate: transaction.transactionDate,
            },
        });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// GET /api/transactions/range?start=...&end=... — transaksi berdasarkan date range
// Digunakan oleh ReportView untuk filter laporan
app.get("/api/transactions/range", (req, res) => {
    try {
        const { start, end } = req.query;
        if (!start || !end) {
            throw new ValidationError("Parameter start dan end required (YYYY-MM-DD)");
        }
        const transactions = transactionService.getByDateRange(
            start as string,
            end as string,
        );
        const data = transactions.map(t => ({
            id: t.id,
            code: t.code,
            userId: t.userId,
            items: t.items,
            totalAmount: t.totalAmount,
            paymentMethod: t.paymentMethod,
            status: t.status,
            transactionDate: t.transactionDate,
        }));
        res.json({ success: true, data });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== REPORT ENDPOINTS ========================

// GET /api/reports — ringkasan dashboard
app.get("/api/reports", (_req, res) => {
    try {
        const db = DatabaseConnection.getInstance();

        // Revenue & transaksi hari ini
        const today = new Date().toISOString().slice(0, 10);
        const todaySummary = db
            .prepare(
                `SELECT
                    COUNT(*) as trx_count,
                    COALESCE(SUM(total_amount), 0) as revenue
                 FROM transactions
                 WHERE date(transaction_date) = ? AND payment_status = 'SUCCESS'`
            )
            .get(today) as { trx_count: number; revenue: number };

        // Low stock count & detail
        const lowStockProducts = productRepo.findLowStock();

        // Total transaksi
        const totalTrx = db
            .prepare("SELECT COUNT(*) as cnt FROM transactions")
            .get() as { cnt: number };

        res.json({
            success: true,
            data: {
                todayRevenue: todaySummary.revenue,
                todayTrxCount: todaySummary.trx_count,
                lowStockCount: lowStockProducts.length,
                totalTransactions: totalTrx.cnt,
                lowStockProducts: lowStockProducts.map(mapProduct),
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: String(error) });
    }
});

// ======================== AUTH ENDPOINTS ========================

// POST /api/auth/login — login user, return user data + role
app.post("/api/auth/login", (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            throw new ValidationError("Username dan password harus diisi");
        }
        const user = authService.login(username, password);
        const row = userRepo.findByUsername(username);
        // Ambil role dari database
        const db = DatabaseConnection.getInstance();
        const userRow = db
            .prepare("SELECT role FROM users WHERE id = ?")
            .get(user.id) as { role: string } | undefined;
        res.json({
            success: true,
            data: {
                id: user.id,
                username: user.username,
                fullName: user.fullName,
                role: userRow?.role || "CASHIER",
            },
        });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 401 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== USER ENDPOINTS ========================

// GET /api/users — semua user aktif (admin only)
app.get("/api/users", (_req, res) => {
    try {
        const users = userRepo.findAll();
        const db = DatabaseConnection.getInstance();
        const data = users.map(u => {
            const row = db
                .prepare("SELECT role FROM users WHERE id = ?")
                .get(u.id) as { role: string };
            return {
                id: u.id,
                username: u.username,
                fullName: u.fullName,
                role: row?.role || "CASHIER",
                isActive: u.isActive,
            };
        });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: String(error) });
    }
});

// POST /api/users — buat user baru
app.post("/api/users", (req, res) => {
    try {
        const { username, password, fullName, role } = req.body;
        if (!username || !password || !fullName || !role) {
            throw new ValidationError("Semua field (username, password, fullName, role) harus diisi");
        }
        const hashedPassword = authService.hashPassword(password);
        const user = userRepo.create({
            username,
            password: hashedPassword,
            fullName,
            role,
        });
        const db = DatabaseConnection.getInstance();
        const row = db
            .prepare("SELECT role FROM users WHERE id = ?")
            .get(user.id) as { role: string };
        res.status(201).json({
            success: true,
            data: {
                id: user.id,
                username: user.username,
                fullName: user.fullName,
                role: row?.role || "CASHIER",
                isActive: user.isActive,
            },
        });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// PUT /api/users/:id — update user (fullName / password / status)
app.put("/api/users/:id", (req, res) => {
    try {
        const { fullName, password, isActive } = req.body;
        const data: Record<string, unknown> = {};
        if (fullName !== undefined) data.fullName = fullName;
        if (isActive !== undefined) data.isActive = isActive;
        if (password && password.length >= 6) {
            data.password = authService.hashPassword(password);
        }
        const user = userRepo.update(Number(req.params.id), data);
        const db = DatabaseConnection.getInstance();
        const row = db
            .prepare("SELECT role FROM users WHERE id = ?")
            .get(user.id) as { role: string };
        res.json({
            success: true,
            data: {
                id: user.id,
                username: user.username,
                fullName: user.fullName,
                role: row?.role || "CASHIER",
                isActive: user.isActive,
            },
        });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// DELETE /api/users/:id — nonaktifkan user (soft delete)
app.delete("/api/users/:id", (req, res) => {
    try {
        userRepo.update(Number(req.params.id), { isActive: false });
        res.json({ success: true, data: null });
    } catch (error: any) {
        const status = error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== SUPPLIER ENDPOINTS ========================

// GET /api/suppliers — daftar supplier (opsional ?keyword=)
app.get("/api/suppliers", (req, res) => {
    try {
        const { keyword } = req.query;
        let result;
        if (keyword && typeof keyword === "string") {
            result = supplierService.search(keyword).map(mapSupplier);
        } else {
            result = supplierService.getAll().map(mapSupplier);
        }
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// GET /api/suppliers/:id — detail supplier
app.get("/api/suppliers/:id", (req, res) => {
    try {
        const result = mapSupplier(supplierService.getById(Number(req.params.id)));
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// POST /api/suppliers — tambah supplier
app.post("/api/suppliers", (req, res) => {
    try {
        const result = mapSupplier(supplierService.create(req.body));
        res.status(201).json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// PUT /api/suppliers/:id — update supplier
app.put("/api/suppliers/:id", (req, res) => {
    try {
        const result = mapSupplier(supplierService.update(Number(req.params.id), req.body));
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// DELETE /api/suppliers/:id — hapus supplier (soft delete)
app.delete("/api/suppliers/:id", (req, res) => {
    try {
        supplierService.delete(Number(req.params.id));
        res.json({ success: true, data: null });
    } catch (error: any) {
        const status = error.name === "NotFoundError" ? 404 : error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== PURCHASE ORDER ENDPOINTS ========================

// GET /api/purchase-orders — daftar PO (opsional ?supplierId=, ?status=)
app.get("/api/purchase-orders", (req, res) => {
    try {
        const { supplierId, status } = req.query;
        let result;
        if (supplierId) {
            result = poRepo.findBySupplierId(Number(supplierId)).map(mapPurchaseOrder);
        } else if (status && typeof status === "string") {
            result = poRepo.findByStatus(status as "DRAFT" | "ORDERED" | "RECEIVED" | "CANCELLED").map(mapPurchaseOrder);
        } else {
            result = poRepo.findAll().map(mapPurchaseOrder);
        }
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// GET /api/purchase-orders/:id — detail PO + items
app.get("/api/purchase-orders/:id", (req, res) => {
    try {
        const result = mapPurchaseOrder(poRepo.findById(Number(req.params.id)));
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "NotFoundError" ? 404 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// POST /api/purchase-orders — buat PO baru
app.post("/api/purchase-orders", (req, res) => {
    try {
        const { supplierId, items, notes, createdBy } = req.body;
        const result = mapPurchaseOrder(
            poRepo.create({
                supplierId,
                items,
                notes,
                createdBy: createdBy || 1,
            })
        );
        res.status(201).json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// PUT /api/purchase-orders/:id/status — update status PO
app.put("/api/purchase-orders/:id/status", (req, res) => {
    try {
        const { status } = req.body;
        const result = mapPurchaseOrder(
            poRepo.updateStatus(Number(req.params.id), status as "DRAFT" | "ORDERED" | "RECEIVED" | "CANCELLED", req.body.userId)
        );
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// GET /api/purchase-orders/:id/receive — terima barang PO
app.get("/api/purchase-orders/:id/receive", (req, res) => {
    try {
        const userId = Number(req.query.userId) || 1;
        const result = mapPurchaseOrder(poRepo.receiveItems(Number(req.params.id), userId));
        res.json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== STOCK MOVEMENT ENDPOINTS ========================

// GET /api/stock-movements — riwayat pergerakan stok (opsional ?productId=, ?type=, ?startDate=, ?endDate=)
app.get("/api/stock-movements", (req, res) => {
    try {
        const { productId, type, startDate, endDate } = req.query;
        let result;

        if (productId) {
            result = stockMovementRepo.findByProductId(Number(productId));
            if (type && typeof type === "string") {
                result = result.filter(m => m.movementType === type);
            }
        } else if (type && typeof type === "string") {
            result = stockMovementRepo.findByType(type);
        } else if (startDate && endDate && typeof startDate === "string" && typeof endDate === "string") {
            result = stockMovementRepo.findByDateRange(startDate, endDate);
        } else {
            result = stockMovementRepo.findAll();
        }

        res.json({ success: true, data: result.map(mapStockMovement) });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// POST /api/stock-movements — penyesuaian stok (adjustment)
app.post("/api/stock-movements", (req, res) => {
    try {
        const { productId, quantity, reason, userId } = req.body;
        const result = mapStockMovement(
            inventoryService.adjustStock(productId, quantity, reason, userId || 1)
        );
        res.status(201).json({ success: true, data: result });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== STOCK VALUATION ENDPOINTS ========================

// GET /api/stock-valuation — nilai total inventory + breakdown
app.get("/api/stock-valuation", (_req, res) => {
    try {
        const total = stockValuationService.getValuation();
        const byCategory = stockValuationService.getValuationByCategory();
        const detailed = stockValuationService.getDetailedValuation();
        res.json({
            success: true,
            data: { total, byCategory, detailed },
        });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== SUPPLIER PERFORMANCE ENDPOINTS ========================

// GET /api/supplier-performance — performa semua supplier
app.get("/api/supplier-performance", (_req, res) => {
    try {
        const data = supplierPerformanceService.getPerformance();
        res.json({ success: true, data });
    } catch (error: any) {
        const status = error.name === "ValidationError" ? 400 : 500;
        res.status(status).json({ success: false, error: error.message });
    }
});

// ======================== START ========================
const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
    console.log(`\nMini POS Server API berjalan di http://localhost:${PORT}`);
    console.log(`Endpoints:`);
    console.log(`  POST   /api/auth/login              — Login user`);
    console.log(`  GET    /api/products               — Daftar produk`);
    console.log(`  GET    /api/products/low-stock      — Produk stok rendah`);
    console.log(`  GET    /api/products/:id            — Detail produk`);
    console.log(`  POST   /api/products                — Tambah produk`);
    console.log(`  PUT    /api/products/:id            — Update produk`);
    console.log(`  DELETE /api/products/:id            — Hapus produk`);
    console.log(`  GET    /api/categories              — Daftar kategori`);
    console.log(`  POST   /api/categories              — Tambah kategori`);
    console.log(`  PUT    /api/categories/:id          — Update kategori`);
    console.log(`  DELETE /api/categories/:id          — Hapus kategori`);
    console.log(`  POST   /api/transactions/process    — Proses transaksi + potong stok`);
    console.log(`  GET    /api/reports                 — Ringkasan dashboard`);
    console.log(`  GET    /api/users                   — Daftar user`);
    console.log(`  POST   /api/users                   — Tambah user`);
    console.log(`  PUT    /api/users/:id               — Update user`);
    console.log(`  DELETE /api/users/:id               — Nonaktifkan user`);
    console.log(`  GET    /api/suppliers               — Daftar supplier`);
    console.log(`  POST   /api/suppliers               — Tambah supplier`);
    console.log(`  PUT    /api/suppliers/:id            — Update supplier`);
    console.log(`  DELETE /api/suppliers/:id            — Hapus supplier`);
    console.log(`  GET    /api/purchase-orders          — Daftar PO`);
    console.log(`  POST   /api/purchase-orders          — Buat PO baru`);
    console.log(`  PUT    /api/purchase-orders/:id/status — Update status PO`);
    console.log(`  GET    /api/purchase-orders/:id/receive — Terima barang PO`);
    console.log(`  GET    /api/stock-movements          — Riwayat pergerakan stok`);
    console.log(`  POST   /api/stock-movements          — Penyesuaian stok`);
    console.log(`  GET    /api/stock-valuation           — Nilai total inventory`);
    console.log(`  GET    /api/supplier-performance      — Performa supplier\n`);
});
