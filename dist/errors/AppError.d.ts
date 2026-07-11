/**
 * Base error class untuk semua error di aplikasi.
 * Extends native Error dan menambahkan statusCode.
 */
export declare class AppError extends Error {
    statusCode: number;
    constructor(message: string, statusCode?: number);
}
/**
 * Error saat resource tidak ditemukan.
 * Contoh: product dengan ID tertentu tidak ada di database.
 */
export declare class NotFoundError extends AppError {
    constructor(message: string);
}
/**
 * Error saat validasi data gagal.
 * Contoh: SKU sudah dipakai, harga negatif, dll.
 */
export declare class ValidationError extends AppError {
    constructor(message: string);
}
/**
 * Error saat operasi database gagal.
 * Menyimpan original error untuk debugging.
 */
export declare class DatabaseError extends AppError {
    originalError?: Error | undefined;
    constructor(message: string, originalError?: Error | undefined);
}
//# sourceMappingURL=AppError.d.ts.map