/**
 * Standalone seed script.
 * Menjalankan inisialisasi database (schema + seed data).
 *
 * Cara menjalankan:
 *   npx tsx src/database/seed.ts
 *
 * Atau setelah build:
 *   node dist/database/seed.js
 */
import { DatabaseConnection, sqlJsInit } from "./connection.js";
try {
    console.log("[Seed] Memulai inisialisasi database...");
    await sqlJsInit;
    DatabaseConnection.initialize();
    console.log("[Seed] Inisialisasi database berhasil!");
}
catch (err) {
    console.error("[Seed] Gagal menginisialisasi database:", err);
    process.exit(1);
}
finally {
    DatabaseConnection.close();
}
//# sourceMappingURL=seed.js.map