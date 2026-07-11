import type { PaymentStrategy, PaymentResult } from "../interfaces/PaymentStrategy.js";

/**
 * Pembayaran tunai (cash).
 * Menvalidasi apakah uang yang diterima cukup dan menghitung kembalian.
 */
export class CashPayment implements PaymentStrategy {
    readonly methodName = "CASH";
    private cashReceived: number;
    private changeAmount: number = 0;

    constructor(cashReceived: number) {
        if (cashReceived < 0) {
            throw new Error("Jumlah uang tidak boleh negatif");
        }
        this.cashReceived = cashReceived;
    }

    validatePayment(amount: number): boolean {
        return this.cashReceived >= amount;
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
                message: `Uang tidak cukup: diterima Rp ${this.cashReceived.toLocaleString("id-ID")}, dibutuhkan Rp ${amount.toLocaleString("id-ID")}`,
                transactionCode: ""
            };
        }

        this.changeAmount = this.cashReceived - amount;
        return {
            success: true,
            message: `Pembayaran tunai berhasil. Diterima: Rp ${this.cashReceived.toLocaleString("id-ID")}, Kembalian: Rp ${this.changeAmount.toLocaleString("id-ID")}`,
            transactionCode: `CSH-${Date.now()}`,
            changeAmount: this.changeAmount
        };
    }

    getPaymentSummary(): string {
        return `Cash Payment: Rp ${this.cashReceived.toLocaleString("id-ID")}`;
    }
}