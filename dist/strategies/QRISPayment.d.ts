import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";
/**
 * Pembayaran QRIS (simulasi).
 * Dalam implementasi nyata, ini akan generate QR code dan menunggu konfirmasi.
 * Untuk praktikum, kita simulasikan pembayaran selalu berhasil.
 */
export declare class QRISPayment implements PaymentStrategy {
    readonly methodName = "QRIS";
    private readonly QRIS_LIMIT;
    validatePayment(amount: number): boolean;
    processPayment(amount: number): PaymentResult;
    getPaymentSummary(): string;
}
//# sourceMappingURL=QRISPayment.d.ts.map