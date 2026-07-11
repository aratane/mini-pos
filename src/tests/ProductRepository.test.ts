/**
 * Unit test sederhana untuk ProductRepository dengan database in-memory.
 *
 * Cara menjalankan:
 *   npx tsx src/tests/ProductRepository.test.ts
 */

import { ProductRepository } from "../repositories/ProductRepository.js";
import { DatabaseConnection, SqlJsDatabase, sqlJsInit } from "../database/connection.js";
import { NotFoundError, ValidationError } from "../errors/AppError.js";

let passed = 0;
let failed = 0;

function assert(label: string, condition: boolean, detail?: string): void {
    if (condition) {
        console.log(`  ✓ ${label}`);
        passed++;
    } else {
        console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
        failed++;
    }
}

function assertThrows(label: string, fn: () => void, expectedErrorClass: any, expectedMessage?: string): void {
    try {
        fn();
        console.log(`  ✗ ${label} — expected error but none thrown`);
        failed++;
    } catch (err: any) {
        if (err instanceof expectedErrorClass) {
            if (expectedMessage && !err.message.includes(expectedMessage)) {
                console.log(`  ✗ ${label} — wrong message: got "${err.message}", expected to include "${expectedMessage}"`);
                failed++;
            } else {
                console.log(`  ✓ ${label}`);
                passed++;
            }
        } else {
            console.log(`  ✗ ${label} — wrong error type: got ${err.constructor.name}, expected ${expectedErrorClass.name}`);
            failed++;
        }
    }
}

// ======================== SETUP ========================
console.log("\n=== SETUP: In-memory Database ===\n");

// Inisialisasi sql.js WASM
await sqlJsInit;

// Buat database in-memory
const db = new SqlJsDatabase(":memory:");
db.pragma("foreign_keys = ON");

// Buat schema
db.exec(`
    CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sku TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        category_id INTEGER NOT NULL,
        price REAL NOT NULL CHECK(price > 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
        description TEXT DEFAULT '',
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (category_id) REFERENCES categories(id)
    );
`);

// Seed data minimal
db.exec(`
    INSERT INTO categories (id, name, description) VALUES (1, 'Makanan', 'Makanan siap saji');
    INSERT INTO categories (id, name, description) VALUES (2, 'Minuman', 'Minuman dingin dan panas');
    INSERT INTO products (sku, name, category_id, price, stock, description) VALUES
        ('FD001', 'Nasi Goreng', 1, 15000, 50, 'Nasi goreng spesial'),
        ('FD002', 'Mie Goreng', 1, 12000, 40, 'Mie goreng spesial'),
        ('BV001', 'Teh Botol', 2, 5000, 100, 'Teh botol sosro'),
        ('SN001', 'Chitato', 1, 10000, 3, 'Chitato rasa sapi panggang');
`);

// Override singleton — inject in-memory db
// Catatan: Karena ProductRepository menggunakan DatabaseConnection singleton,
// kita set instance internalnya langsung.
const conn = DatabaseConnection as any;
conn.instance = db;

const repo = new ProductRepository();

// ======================== TESTS ========================
console.log("\n=== TEST: findAll ===\n");

{
    const products = repo.findAll();
    assert("findAll returns 4 products", products.length === 4);
    assert("findAll sorts by name", products[0]!.sku === "SN001"); // Chitato (alphabetically first)
    assert("Results are Product instances", products.every(p => p.constructor.name === "Product"));
}

console.log("\n=== TEST: findAll with pagination ===\n");

{
    const page1 = repo.findAll(1, 2);
    assert("Page 1 returns 2 products", page1.length === 2);

    const page2 = repo.findAll(2, 2);
    assert("Page 2 returns 2 products", page2.length === 2);

    const page3 = repo.findAll(3, 2);
    assert("Page 3 returns 0 products", page3.length === 0);
}

console.log("\n=== TEST: findAllWithCategory (JOIN) ===\n");

{
    const results = repo.findAllWithCategory();
    assert("JOIN returns 4 products", results.length === 4);
    assert("First product has categoryName", results[0]!.categoryName.length > 0);
    const minuman = results.filter(r => r.categoryName === "Minuman");
    assert("Minuman category has 1 product", minuman.length === 1);
    assert("Minuman product is Teh Botol", minuman[0]!.product.sku === "BV001");
}

console.log("\n=== TEST: findById ===\n");

{
    const p = repo.findById(1);
    assert("findById(1) returns Nasi Goreng", p.name === "Nasi Goreng");
    assert("SKU matches", p.sku === "FD001");
    assert("Price is 15000", p.price === 15000);
    assert("Stock is 50", p.stock === 50);
}

{
    assertThrows(
        "findById(999) throws NotFoundError",
        () => repo.findById(999),
        NotFoundError,
        "tidak ditemukan"
    );
}

console.log("\n=== TEST: findBySku ===\n");

{
    const p = repo.findBySku("fd001");
    assert("findBySku finds with lowercase", p !== undefined);
    assert("SKU normalized to uppercase", p!.sku === "FD001");
}

{
    const p = repo.findBySku("NONEXISTENT");
    assert("findBySku returns undefined for missing", p === undefined);
}

console.log("\n=== TEST: create ===\n");

{
    const p = repo.create({
        sku: "FD003",
        name: "Nasi Uduk",
        categoryId: 1,
        price: 10000,
        stock: 30,
        description: "Nasi uduk komplit",
    });
    assert("Created product gets an ID", p.id > 0);
    assert("Created product name matches", p.name === "Nasi Uduk");
    assert("SKU uppercased", p.sku === "FD003");
}

{
    assertThrows(
        "create with duplicate SKU throws ValidationError",
        () => repo.create({ sku: "FD001", name: "Duplicate", categoryId: 1, price: 5000, stock: 10 }),
        ValidationError,
        "sudah digunakan"
    );
}

{
    assertThrows(
        "create with invalid categoryId throws ValidationError",
        () => repo.create({ sku: "XX001", name: "Invalid", categoryId: 999, price: 5000, stock: 10 }),
        ValidationError,
        "tidak ditemukan"
    );
}

console.log("\n=== TEST: update ===\n");

{
    const updated = repo.update(1, { price: 17000, name: "Nasi Goreng Spesial" });
    assert("Updated name changes", updated.name === "Nasi Goreng Spesial");
    assert("Updated price changes", updated.price === 17000);
    assert("Stock unchanged", updated.stock === 50);
}

{
    assertThrows(
        "update non-existent throws NotFoundError",
        () => repo.update(999, { name: "X" }),
        NotFoundError
    );
}

console.log("\n=== TEST: search ===\n");

{
    const results = repo.search("goreng");
    assert("Search 'goreng' returns 2", results.length === 2);
    assert("All results contain 'goreng'", results.every(p => p.name.toLowerCase().includes("goreng")));
}

{
    const results = repo.search("XXYYZZ");
    assert("Search non-existent returns 0", results.length === 0);
}

console.log("\n=== TEST: findByCategory ===\n");

{
    const results = repo.findByCategory(2);
    assert("Category 2 has 1 product", results.length === 1);
    assert("Product is Teh Botol", results[0]!.sku === "BV001");
}

console.log("\n=== TEST: findLowStock ===\n");

{
    const results = repo.findLowStock();
    assert("Low stock (<5) returns at least 1", results.length >= 1);
    const chitato = results.find(p => p.sku === "SN001");
    assert("Chitato is low stock (stock=3)", chitato !== undefined);
    assert("All results have stock < 5", results.every(p => p.stock < 5));
}

{
    const results = repo.findLowStock(10);
    assert("Low stock (<10) returns more", results.length >= 1);
}

console.log("\n=== TEST: updateStock ===\n");

{
    const before = repo.findById(1);
    repo.updateStock(1, -5);
    const after = repo.findById(1);
    assert("Stock decreased by 5", after.stock === before.stock - 5);
}

{
    assertThrows(
        "updateStock to negative throws ValidationError",
        () => repo.updateStock(4, -100), // Chitato stock only 3
        ValidationError,
        "tidak cukup"
    );
}

console.log("\n=== TEST: delete (soft) ===\n");

{
    const p = repo.create({ sku: "DEL01", name: "To Delete", categoryId: 1, price: 5000, stock: 10 });
    const beforeDelete = repo.findAll().length;
    repo.delete(p.id);
    const afterDelete = repo.findAll().length;
    assert("Product count decreases after delete", afterDelete === beforeDelete - 1);
    const deletedProduct = repo.findById(p.id);
    assert("Product still exists in DB", deletedProduct !== undefined);
    assert("Product name preserved", deletedProduct.name === "To Delete");
    assert("Product deactivated", !(deletedProduct as any).isActive);
}

// ======================== CLEANUP ========================
console.log("\n=== CLEANUP ===\n");

db.close();

console.log(`\n========== HASIL: ${passed} passed, ${failed} failed ==========\n`);
process.exit(failed > 0 ? 1 : 0);
