import { PaymentFactory } from "./PaymentFactory.js";
export class TransactionService {
    cart = [];
    addItem(item) {
        this.cart.push(item);
    }
    clearCart() {
        this.cart = [];
    }
    calculateTotal() {
        return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }
    getCart() {
        return [...this.cart];
    }
    processPayment(strategy) {
        const total = this.calculateTotal();
        if (this.cart.length === 0) {
            return {
                success: false,
                message: "Keranjang kosong",
                transactionCode: ""
            };
        }
        if (!strategy.validatePayment(total)) {
            return {
                success: false,
                message: `Pembayaran gagal untuk ${strategy.methodName}`,
                transactionCode: ""
            };
        }
        const result = strategy.processPayment(total);
        if (result.success) {
            this.displayPaymentResult(strategy, result, total);
        }
        return result;
    }
    displayPaymentResult(strategy, result, total) {
        console.log("=".repeat(50));
        console.log("STRUK PEMBAYARAN");
        console.log("=".repeat(50));
        console.log("Item:");
        for (const item of this.cart) {
            const subtotal = item.price * item.quantity;
            console.log(`  - ${item.name} x${item.quantity}: Rp ${subtotal.toLocaleString("id-ID")}`);
        }
        console.log("-".repeat(50));
        console.log(`Total: Rp ${total.toLocaleString("id-ID")}`);
        console.log(`Metode: ${strategy.getPaymentSummary()}`);
        console.log("-".repeat(50));
        console.log(result.message);
        console.log(`Kode Transaksi: ${result.transactionCode}`);
        if (result.changeAmount !== undefined) {
            console.log(`Kembalian: Rp ${result.changeAmount.toLocaleString("id-ID")}`);
        }
        console.log("=".repeat(50));
    }
}
//# sourceMappingURL=TransactionService.js.map