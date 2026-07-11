import initSqlJs, {} from "sql.js";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
// ======================== SQL.JS INIT ========================
let SQL;
/**
 * Promise yang resolve ketika sql.js (WASM) sudah siap digunakan.
 * WAJIB di-await sebelum memanggil DatabaseConnection.getInstance().
 *
 * Contoh:
 * ```typescript
 * import { sqlJsInit } from "./database/connection.js";
 * await sqlJsInit;
 * DatabaseConnection.initialize();
 * ```
 */
const sqlJsInit = initSqlJs({
// Jika diperlukan, tentukan lokasi WASM file:
// locateFile: (file: string) => new URL(`node_modules/sql.js/dist/${file}`, import.meta.url).href,
}).then((sql) => {
    SQL = sql;
});
export { sqlJsInit };
// ======================== STATEMENT WRAPPER ========================
/**
 * Wrapper untuk prepared statement sql.js.
 * Mengimplementasikan API yg kompatibel dengan better-sqlite3 Statement.
 */
class Statement {
    db;
    sql;
    parent;
    constructor(db, sql, parent) {
        this.db = db;
        this.sql = sql;
        this.parent = parent;
    }
    /**
     * Execute prepared statement dan return semua baris sebagai array of objects.
     */
    all(...params) {
        const stmt = this.db.prepare(this.sql);
        if (params.length > 0)
            stmt.bind(params);
        const rows = [];
        while (stmt.step()) {
            rows.push(stmt.getAsObject());
        }
        stmt.free();
        return rows;
    }
    /**
     * Execute prepared statement dan return baris pertama, atau undefined.
     */
    get(...params) {
        const stmt = this.db.prepare(this.sql);
        if (params.length > 0)
            stmt.bind(params);
        const row = stmt.step() ? stmt.getAsObject() : undefined;
        stmt.free();
        return row;
    }
    /**
     * Execute prepared statement untuk INSERT/UPDATE/DELETE.
     * Mencatat perubahan dan auto-save ke file.
     */
    run(...params) {
        if (params.length > 0) {
            this.db.run(this.sql, params);
        }
        else {
            this.db.run(this.sql);
        }
        this.parent.save();
        const changes = this.db.getRowsModified();
        // Ambil last_insert_rowid dari koneksi yang sama
        let lastInsertRowid = 0;
        try {
            const result = this.db.exec("SELECT last_insert_rowid()");
            if (result &&
                result.length > 0 &&
                result[0].values.length > 0 &&
                result[0].values[0].length > 0) {
                lastInsertRowid = Number(result[0].values[0][0]);
            }
        }
        catch (_) {
            // last_insert_rowid() mungkin gagal untuk non-INSERT statement
        }
        return { changes, lastInsertRowid };
    }
}
// ======================== DATABASE WRAPPER ========================
/**
 * Wrapper untuk database sql.js.
 * Mengimplementasikan API subset better-sqlite3 yang digunakan repositori.
 * - Singleton DatabaseConnection tetap digunakan.
 * - Semua write operation auto-save ke file (kecuali :memory:).
 */
export class SqlJsDatabase {
    db;
    filePath = null;
    /**
     * @param dbPath Path ke file database, atau ":memory:" untuk in-memory.
     */
    constructor(dbPath) {
        if (dbPath === ":memory:") {
            this.db = new SQL.Database();
        }
        else {
            this.filePath = dbPath;
            if (existsSync(dbPath)) {
                const buffer = readFileSync(dbPath);
                this.db = new SQL.Database(buffer);
            }
            else {
                this.db = new SQL.Database();
            }
        }
    }
    /**
     * Execute SQL string (multi-statement supported). Tidak return hasil.
     */
    exec(sql) {
        this.db.run(sql);
        this.save();
    }
    /**
     * Buat prepared statement wrapper.
     */
    prepare(sql) {
        return new Statement(this.db, sql, this);
    }
    /**
     * Set pragma.
     */
    pragma(str) {
        this.db.run("PRAGMA " + str);
    }
    /**
     * Buat transaction wrapper.
     * Fungsi yang dikembalikan akan BEGIN/COMMIT/ROLLBACK secara otomatis.
     *
     * Contoh:
     * ```typescript
     * const execTx = db.transaction(() => {
     *     db.prepare("INSERT INTO ...").run(data);
     * });
     * execTx();
     * ```
     */
    transaction(fn) {
        const self = this;
        return function (...args) {
            self.db.run("BEGIN");
            try {
                const result = fn.apply(this, args);
                self.db.run("COMMIT");
                self.save();
                return result;
            }
            catch (err) {
                self.db.run("ROLLBACK");
                throw err;
            }
        };
    }
    /**
     * Tutup koneksi database.
     */
    close() {
        this.save();
        this.db.close();
    }
    /**
     * Persist database ke file (kecuali :memory:).
     * Dipanggil otomatis setelah setiap write operation.
     */
    save() {
        if (this.filePath) {
            const data = this.db.export();
            const buffer = Buffer.from(data);
            writeFileSync(this.filePath, buffer);
        }
    }
}
// ======================== SINGLETON ========================
/**
 * Singleton class untuk koneksi database SQLite via sql.js.
 * Memastikan hanya ada SATU koneksi database di seluruh aplikasi.
 */
export class DatabaseConnection {
    static instance = null;
    /**
     * Private constructor — tidak bisa di-instantiate dari luar.
     */
    constructor() { }
    /**
     * Mendapatkan instance koneksi database.
     * Jika belum ada, buat baru. Jika sudah ada, kembalikan yang sama.
     */
    static getInstance(dbPath = "pos.db") {
        if (!DatabaseConnection.instance) {
            DatabaseConnection.instance = new SqlJsDatabase(dbPath);
            DatabaseConnection.instance.pragma("journal_mode = WAL");
            DatabaseConnection.instance.pragma("foreign_keys = ON");
            console.log(`[DB] Connected to ${dbPath}`);
        }
        return DatabaseConnection.instance;
    }
    /**
     * Inisialisasi database: jalankan schema dan seed.
     */
    static initialize(dbPath = "pos.db") {
        const db = DatabaseConnection.getInstance(dbPath);
        // Baca file SQL
        const __dirname = dirname(fileURLToPath(import.meta.url));
        const schemaSQL = readFileSync(join(__dirname, "schema.sql"), "utf-8");
        const seedSQL = readFileSync(join(__dirname, "seed.sql"), "utf-8");
        // Jalankan dalam transaction untuk atomicity
        db.exec("BEGIN");
        try {
            db.exec(schemaSQL);
            db.exec(seedSQL);
            db.exec("COMMIT");
            console.log("[DB] Schema created and data seeded");
        }
        catch (err) {
            db.exec("ROLLBACK");
            console.error("[DB] Initialization failed, rolling back");
            throw err;
        }
    }
    /**
     * Inisialisasi database untuk server — hanya buat & seed jika tabel belum ada.
     * Ini memastikan data persist antar restart server.
     */
    static initializeServer(dbPath = "pos.db") {
        const db = DatabaseConnection.getInstance(dbPath);
        const tableCount = db
            .prepare("SELECT COUNT(*) as cnt FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
            .get();
        if (tableCount.cnt > 0) {
            console.log("[DB] Tables already exist, skipping initialization");
            return;
        }
        DatabaseConnection.initialize(dbPath);
    }
    /**
     * Menutup koneksi database.
     */
    static close() {
        if (DatabaseConnection.instance) {
            DatabaseConnection.instance.close();
            DatabaseConnection.instance = null;
            console.log("[DB] Connection closed");
        }
    }
}
//# sourceMappingURL=connection.js.map