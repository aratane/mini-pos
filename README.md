# Mini POS (Point of Sale)

Sistem Point of Sale desktop sederhana berbasis TypeScript + Electron dengan arsitektur OOP, pattern Singleton, Strategy, Repository, Observer, dan database SQLite.

## Prerequisites

- Node.js 18+
- npm
- **Tidak perlu** Visual Studio Build Tools / C++ compiler — database menggunakan sql.js (pure JavaScript + WASM, zero native compilation)

## Cara Menjalankan (Desktop)

```bash
# 1. Install dependencies
npm install

# 2. Compile TypeScript
npm run build

# 3. Jalankan aplikasi desktop (Electron)
npm run electron:dev

# 4. App akan terbuka otomatis sebagai window desktop
#    Login: admin / admin123
```

### Script Lainnya

```bash
# Build + run console demo (tanpa GUI)
npm start

# Watch mode (compile otomatis)
npm run dev

# Unit test (database in-memory)
npx tsx src/tests/ProductRepository.test.ts

# Seed database terpisah
npx tsx src/database/seed.ts

# Build installer Linux (AppImage)
npm run electron:build:linux

# Build installer Linux + Windows
npm run electron:build
```

## Cara Menghentikan

```bash
# Tutup window aplikasi Electron — server otomatis berhenti

# Atau tekan Ctrl + C di terminal tempat electron:dev berjalan

# Atau jika server berjalan di background tanpa Electron:
# Linux/Mac:
fuser -k 3000/tcp
# Windows (PowerShell):
# Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess
```

### Akun Demo

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | ADMIN |
| `kasir01` | `kasir123` | CASHIER |
| `kasir02` | `kasir123` | CASHIER |

## Struktur Project

```
mini-pos/
├── src/
│   ├── main.ts                        # Entry point & demo runner
│   ├── database/
│   │   ├── schema.sql                 # DDL — 9 tabel (SQLite)
│   │   ├── seed.sql                   # Seed data awal
│   │   ├── connection.ts              # Singleton DatabaseConnection
│   │   └── seed.ts                    # Standalone seed script
│   ├── errors/
│   │   └── AppError.ts                # AppError, NotFoundError, ValidationError, DatabaseError
│   ├── interfaces/
│   │   ├── Displayable.ts             # toDisplayString(), toDetailString()
│   │   ├── PaymentStrategy.ts         # Strategy pattern interface
│   │   └── StockObserver.ts           # [NEW] Observer pattern interface
│   ├── models/                        # Domain entities (17 file)
│   │   ├── BaseModel.ts               # Abstract: id, createdAt, validate()
│   │   ├── User.ts, Admin.ts, Cashier.ts, Supervisor.ts
│   │   ├── Product.ts, Category.ts
│   │   ├── Cart.ts, CartItem.ts
│   │   ├── Order.ts, OrderItem.ts
│   │   ├── Payment.ts
│   │   ├── Transaction.ts
│   │   ├── Report.ts
│   │   ├── Supplier.ts                # [NEW] Supplier model with Displayable
│   │   ├── PurchaseOrder.ts           # [NEW] PO model with state machine
│   │   └── StockMovement.ts           # [NEW] Audit trail model
│   ├── strategies/                    # Strategy pattern
│   │   ├── TransactionService.ts      # Cart manager + PaymentFactory
│   │   ├── CashPayment.ts
│   │   ├── QRISPayment.ts
│   │   ├── TransferPayment.ts
│   │   ├── CreditCardPayment.ts
│   │   └── PaymentFactory.ts
│   ├── repositories/                  # SQLite CRUD via prepared statements
│   │   ├── ProductRepository.ts       # Produk + JOIN kategori + pagination
│   │   ├── CategoryRepository.ts      # Kategori, cek produk sebelum delete
│   │   ├── UserRepository.ts          # User + findByUsername
│   │   ├── SupplierRepository.ts      # [NEW] SQLite CRUD + referential integrity
│   │   ├── PurchaseOrderRepository.ts # [NEW] Atomic transactions + receive
│   │   └── StockMovementRepository.ts # [NEW] Audit trail + batch operations
│   ├── services/
│   │   ├── ProductService.ts
│   │   ├── CategoryService.ts
│   │   ├── TransactionService.ts
│   │   ├── SupplierService.ts         # [NEW] Business logic + validation
│   │   ├── InventoryService.ts        # [NEW] Observer Subject + stock management
│   │   ├── StockValuationService.ts   # [NEW] Inventory valuation reports
│   │   └── SupplierPerformanceService.ts # [NEW] Supplier analytics
│   ├── observers/
│   │   ├── LowStockAlertObserver.ts   # [NEW] Observer #1: low stock warnings
│   │   └── AutoPurchaseObserver.ts    # [NEW] Observer #2: auto-draft PO
│   ├── reports/
│   │   ├── SalesReport.ts
│   │   └── ProductAnalytics.ts
│   ├── data/
│   │   └── SeedData.ts                # Seed functions (class-based, legacy)
│   ├── tests/
│   │   └── ProductRepository.test.ts  # 42 unit test dengan :memory:
│   └── views/
│       ├── ...
│       ├── SupplierView.ts            # [NEW] Suppliers page view
│       ├── PurchaseOrderView.ts       # [NEW] PO page view
│       └── StockMovementView.ts       # [NEW] Stock movements page view
├── controllers/
│   ├── ...
│   ├── SupplierController.ts          # [NEW] Suppliers page controller
│   ├── PurchaseOrderController.ts     # [NEW] PO page controller
│   └── StockMovementController.ts     # [NEW] Stock movements page controller
├── dist/                              # Compiled JavaScript
├── package.json
├── tsconfig.json
├── AGENTS.md                          # Panduan untuk AI agent
└── README.md
```

## Database (SQLite)

9 tabel dengan foreign keys dan CHECK constraints:

| Tabel | Keterangan |
|---|---|
| `users` | Login + role (ADMIN / CASHIER) |
| `categories` | Kategori produk |
| `products` | Produk dengan SKU unik, stok, foreign key ke categories |
| `transactions` | Transaksi dengan payment method (CASH/QRIS/TRANSFER) |
| `transaction_details` | Item detail setiap transaksi |
| `suppliers` | [NEW] Supplier dengan soft delete |
| `purchase_orders` | [NEW] Purchase Order dengan status DRAFT/ORDERED/RECEIVED/CANCELLED |
| `po_items` | [NEW] Item dalam setiap PO |
| `stock_movements` | [NEW] Riwayat pergerakan stok (IN/OUT/ADJUSTMENT) |

### DatabaseConnection (Singleton)

```typescript
DatabaseConnection.getInstance()       // Koneksi yang sama setiap dipanggil
DatabaseConnection.initialize()        // Baca schema.sql + seed.sql → eksekusi
DatabaseConnection.close()             // Tutup koneksi
```

## Error Classes

| Class | statusCode | Contoh |
|---|---|---|
| `AppError` | 500 (default) | Base class semua error |
| `NotFoundError` | 404 | Produk dengan ID X tidak ditemukan |
| `ValidationError` | 400 | SKU sudah digunakan, stok negatif |
| `DatabaseError` | 500 | Gagal menyimpan, menyimpan `originalError` untuk debugging |

## Repositories (SQLite)

Semua query menggunakan **prepared statements** (`?` placeholder) — tidak ada concatenation, aman dari SQL injection.

### ProductRepository

| Method | Keterangan |
|---|---|
| `findAll(page?, limit?)` | Semua produk aktif, dengan pagination opsional |
| `findAllWithCategory()` | JOIN products + categories → `{ product, categoryName }` |
| `findById(id)` | Cari by ID, throw `NotFoundError` jika tidak ada |
| `findBySku(sku)` | Cari by SKU (case-insensitive) |
| `create(data)` | Buat baru, throw `ValidationError` jika SKU duplicate |
| `update(id, data)` | Partial update pakai COALESCE |
| `delete(id)` | Soft delete (`is_active = 0`) |
| `search(keyword)` | LIKE pada name dan SKU |
| `findByCategory(categoryId)` | Filter by kategori |
| `findLowStock(threshold)` | Stok di bawah threshold |
| `updateStock(id, delta)` | Increment/decrement, validasi tidak negatif |

### CategoryRepository

`delete()` mengecek apakah masih ada produk aktif di kategori tersebut — jika masih ada, throw `ValidationError`.

### UserRepository

| Method | Keterangan |
|---|---|
| `findAll()` | Semua user aktif |
| `findById(id)` | Throw `NotFoundError` jika tidak ada |
| `findByUsername(username)` | Cari by username |
| `create(data)` | Validasi role ADMIN/CASHIER, cek duplikasi username |
| `update(id, data)` | Update fullName / isActive |

## Testing

Unit test menggunakan **SQLite in-memory** (`:memory:`) — tidak perlu file database.

```bash
npx tsx src/tests/ProductRepository.test.ts
```

Test mencakup: findAll, pagination, JOIN, CRUD, error handling (NotFoundError, ValidationError), soft delete, update stock.

## OOP Design Patterns

| Pattern | Implementasi |
|---|---|
| **Singleton** | `DatabaseConnection` — satu koneksi database |
| **Strategy** | `PaymentStrategy` — Cash, QRIS, Transfer, Credit Card |
| **Factory** | `PaymentFactory.create()` — return strategy berdasarkan tipe |
| **Repository** | `BaseRepository<T>` → `ProductRepository`, `CategoryRepository`, `UserRepository` |
| **Template Method** | `BaseModel` → abstract `validate()` + concrete `toString()` |
| **Inheritance** | `User` → `Admin`, `Cashier`, `Supervisor` |
| **Polymorphism** | `PaymentStrategy[]`, `BaseRepository<T>`, `User[]` |
| **Observer** | `StockObserver` + `InventoryService` (Subject) + `LowStockAlertObserver`, `AutoPurchaseObserver` |

## Model Validation

| Model | Key rules |
|---|---|
| `BaseModel` | `id > 0` |
| `User` | username ≥ 3, password ≥ 6, fullName tidak kosong |
| `Product` | SKU tidak kosong, price > 0, stock ≥ 0, categoryId > 0; isLowStock jika stock < 5 |
| `CartItem` | quantity > 0, produk aktif, quantity ≤ stock |
| `Order` status flow | `PENDING → PAID → PROCESSING → COMPLETED` / `CANCELLED` (tidak dari COMPLETED) |
| `Transaction` status | `PENDING → SUCCESS / FAILED` |
| `Category` | Nama tidak kosong |

## GUI — Aplikasi Desktop (Electron + Express + PicoCSS)

Jalankan `npm run electron:dev` — app terbuka otomatis sebagai window desktop.

| Halaman | Fitur |
|---|---|
| Login | Autentikasi username/password, session via SessionStorage |
| Dashboard | 3 metric card (revenue, transaksi, low stock) |
| Produk | Search, filter kategori, CRUD, low stock indicator |
| Kategori | CRUD dengan product count, proteksi delete |
| Transaksi | Cart → Payment (Cash/QRIS/Transfer) → Receipt (USD konversi) |
| Laporan | Filter date range, summary, breakdown payment method, Export CSV |
| Pengguna (Admin) | CRUD user ADMIN/CASHIER, nonaktifkan akun |
| Supplier | [NEW] CRUD supplier dengan validasi, soft delete, search |
| Purchase Order | [NEW] Buat/ubah status/terima PO, auto-draft untuk low stock |
| Stock Movement | [NEW] Riwayat pergerakan stok, filter, nilai inventory, performa supplier |

## Dokumentasi Tambahan

Seluruh dokumentasi ada di folder `docs/`:

| File | Isi |
|---|---|
| `docs/class-diagram.md` | Class diagram (Mermaid) — semua model, interface, pattern |
| `docs/erd.md` | Entity Relationship Diagram (Mermaid) — 9 tabel + relasi |
| `docs/oop-design-patterns.md` | Penjelasan 4 pilar OOP + 6 design pattern yang diterapkan |
| `docs/manual-testing.md` | Hasil manual testing 14 test case |

## Submission — Tugas Akhir

Folder `submission/` berisi semua deliverable untuk capstone project:

| File | Isi |
|---|---|
| `submission/oop-design-patterns.txt` | Penjelasan OOP (Encapsulation, Inheritance, Polymorphism, Abstraction) + 5 Design Pattern |
| `submission/presentasi-slides.txt` | Materi presentasi — 16 slide + Q&A |
| `submission/demo-data.txt` | Sample data untuk demo (users, categories, products, transactions) |
| `submission/technical-questions.txt` | Jawaban 4 pertanyaan teknis (OOP, error handling, async, type safety) |
| `submission/manual-testing-results.txt` | Hasil testing 14 test case (TC-01 s/d TC-14) |
| `submission/screenshots/` | 11 screenshot aplikasi (login, dashboard, produk, kategori, cart, payment cash/QRIS/transfer, receipt, laporan, pengguna) |
| `submission/design-doc.md` | [NEW] Design Decision Document — Inventory & Supplier module |

## Inventory & Supplier Module

Modul baru untuk manajemen stok dan supplier dengan 7 fitur:

1. **Supplier CRUD** — Kelola data supplier dengan validasi dan soft delete
2. **Purchase Order** — Buat, pesan, terima PO dengan status state machine
3. **Stock Movement Log** — Riwayat IN/OUT/ADJUSTMENT (immutable audit trail)
4. **Low Stock Observer** — Peringatan otomatis saat stok menipis (< 5)
5. **Auto-Draft PO** — Buat draft PO otomatis untuk produk low-stock
6. **Stock Valuation Report** — Total nilai inventory (harga × stok)
7. **Supplier Performance** — Analisis jumlah PO, total pengeluaran, lead time

### Diagram

- [Class Diagram](docs/class-diagram.md)
- [ERD](docs/erd.md)
- [Design Decision Document](submission/design-doc.md)

## Catatan Penting

- **Import** harus pakai `.js` extension (`import { Product } from "./models/Product.js"`) — enforced oleh `module: NodeNext` + `verbatimModuleSyntax`
- **Error messages, comments, output** dalam Bahasa Indonesia
- **Currency** format: `toLocaleString("id-ID")`
- **Stale artifact**: `dist/services/` masih ada dari refactor lama — source sudah dipindah ke `src/strategies/`
