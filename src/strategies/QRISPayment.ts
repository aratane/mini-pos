import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";

/**
 * Pembayaran QRIS (simulasi).
 * Dalam implementasi nyata, ini akan generate QR code dan menunggu konfirmasi.
 * Untuk praktikum, kita simulasikan pembayaran selalu berhasil.
 */
export class QRISPayment implements PaymentStrategy {
    readonly methodName = "QRIS";
    private readonly QRIS_LIMIT = 5_000_000;

    validatePayment(amount: number): boolean {
        return amount > 0 && amount <= this.QRIS_LIMIT;
    }

    processPayment(amount: number): PaymentResult {
        if (amount <= 0) {
            return {
                success: false,
                message: "Jumlah pembayaran harus lebih dari 0",
                transactionCode: ""
            };
        }

        if (!this.validatePayment(amount)) {
            return {
                success: false,
                message: `Transaksi QRIS maksimal Rp ${this.QRIS_LIMIT.toLocaleString("id-ID")}. Jumlah: Rp ${amount.toLocaleString("id-ID")}`,
                transactionCode: ""
            };
        }

        const transactionCode = `QRI-${Date.now()}`;
        return {
            success: true,
            message: `QRIS Rp ${amount.toLocaleString("id-ID")} - pembayaran dikonfirmasi`,
            transactionCode: transactionCode
        };
    }

    getPaymentSummary(): string {
        return `QRIS Payment (limit: Rp ${this.QRIS_LIMIT.toLocaleString("id-ID")})`;
    }
}