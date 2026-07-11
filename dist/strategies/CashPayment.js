/**
 * Pembayaran tunai (cash).
 * Menvalidasi apakah uang yang diterima cukup dan menghitung kembalian.
 */
export class CashPayment {
    methodName = "CASH";
    cashReceived;
    changeAmount = 0;
    constructor(cashReceived) {
        if (cashReceived < 0) {
            throw new Error("Jumlah uang tidak boleh negatif");
        }
        this.cashReceived = cashReceived;
    }
    validatePayment(amount) {
        return this.cashReceived >= amount;
    }
    processPayment(amount) {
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
    getPaymentSummary() {
        return `Cash Payment: Rp ${this.cashReceived.toLocaleString("id-ID")}`;
    }
}
//# sourceMappingURL=CashPayment.js.map