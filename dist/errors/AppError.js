/**
 * Base error class untuk semua error di aplikasi.
 * Extends native Error dan menambahkan statusCode.
 */
export class AppError extends Error {
    statusCode;
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        // Fix prototype chain — penting di TypeScript
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
/**
 * Error saat resource tidak ditemukan.
 * Contoh: product dengan ID tertentu tidak ada di database.
 */
export class NotFoundError extends AppError {
    constructor(message) {
        super(message, 404);
    }
}
/**
 * Error saat validasi data gagal.
 * Contoh: SKU sudah dipakai, harga negatif, dll.
 */
export class ValidationError extends AppError {
    constructor(message) {
        super(message, 400);
    }
}
/**
 * Error saat operasi database gagal.
 * Menyimpan original error untuk debugging.
 */
export class DatabaseError extends AppError {
    originalError;
    constructor(message, originalError) {
        super(message, 500);
        this.originalError = originalError;
    }
}
//# sourceMappingURL=AppError.js.map