import { type Database as SqlJsDbType } from "sql.js";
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
declare const sqlJsInit: Promise<void>;
export { sqlJsInit };
/**
 * Wrapper untuk prepared statement sql.js.
 * Mengimplementasikan API yg kompatibel dengan better-sqlite3 Statement.
 */
declare class Statement {
    private db;
    private sql;
    private parent;
    constructor(db: SqlJsDbType, sql: string, parent: SqlJsDatabase);
    /**
     * Execute prepared statement dan return semua baris sebagai array of objects.
     */
    all(...params: any[]): any[];
    /**
     * Execute prepared statement dan return baris pertama, atau undefined.
     */
    get(...params: any[]): any | undefined;
    /**
     * Execute prepared statement untuk INSERT/UPDATE/DELETE.
     * Mencatat perubahan dan auto-save ke file.
     */
    run(...params: any[]): {
        changes: number;
        lastInsertRowid: number;
    };
}
/**
 * Wrapper untuk database sql.js.
 * Mengimplementasikan API subset better-sqlite3 yang digunakan repositori.
 * - Singleton DatabaseConnection tetap digunakan.
 * - Semua write operation auto-save ke file (kecuali :memory:).
 */
export declare class SqlJsDatabase {
    private db;
    private filePath;
    /**
     * @param dbPath Path ke file database, atau ":memory:" untuk in-memory.
     */
    constructor(dbPath: string);
    /**
     * Execute SQL string (multi-statement supported). Tidak return hasil.
     */
    exec(sql: string): void;
    /**
     * Buat prepared statement wrapper.
     */
    prepare(sql: string): Statement;
    /**
     * Set pragma.
     */
    pragma(str: string): void;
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
    transaction<T>(fn: (...args: any[]) => T): (...args: any[]) => T;
    /**
     * Tutup koneksi database.
     */
    close(): void;
    /**
     * Persist database ke file (kecuali :memory:).
     * Dipanggil otomatis setelah setiap write operation.
     */
    save(): void;
}
/**
 * Singleton class untuk koneksi database SQLite via sql.js.
 * Memastikan hanya ada SATU koneksi database di seluruh aplikasi.
 */
export declare class DatabaseConnection {
    private static instance;
    /**
     * Private constructor — tidak bisa di-instantiate dari luar.
     */
    private constructor();
    /**
     * Mendapatkan instance koneksi database.
     * Jika belum ada, buat baru. Jika sudah ada, kembalikan yang sama.
     */
    static getInstance(dbPath?: string): SqlJsDatabase;
    /**
     * Inisialisasi database: jalankan schema dan seed.
     */
    static initialize(dbPath?: string): void;
    /**
     * Inisialisasi database untuk server — hanya buat & seed jika tabel belum ada.
     * Ini memastikan data persist antar restart server.
     */
    static initializeServer(dbPath?: string): void;
    /**
     * Menutup koneksi database.
     */
    static close(): void;
}
//# sourceMappingURL=connection.d.ts.map