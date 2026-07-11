import { BrowserAPI } from "../utils/BrowserAPI.js";
import { PaymentModal } from "../views/PaymentModal.js";
import { ReceiptView } from "../views/ReceiptView.js";
import { Product } from "../models/Product.js";
import { Transaction } from "../models/Transaction.js";

interface CartItem {
    productId: number;
    productName: string;
    price: number;
    quantity: number;
}

export class TransactionController {
    private api: BrowserAPI;
    private paymentModal: PaymentModal;
    private receiptView: ReceiptView;
    private cart: CartItem[] = [];
    private productSelect: HTMLSelectElement;
    private quantityInput: HTMLInputElement;
    private cartTableBody: HTMLTableSectionElement;
    private cartTotalEl: HTMLElement;
    private cartItemCountEl: HTMLElement;
    private messageDiv: HTMLElement;
    private checkoutBtn: HTMLButtonElement;
    private clearCartBtn: HTMLButtonElement;
    private cartForm: HTMLFormElement;
    private products: Product[] = [];

    constructor() {
        this.api = new BrowserAPI();
        this.paymentModal = new PaymentModal();
        this.receiptView = new ReceiptView();

        this.productSelect = document.querySelector("#cart-product-select")!;
        this.quantityInput = document.querySelector("#cart-quantity")!;
        this.cartTableBody = document.querySelector("#cart-table-body")!;
        this.cartTotalEl = document.querySelector("#cart-total")!;
        this.cartItemCountEl = document.querySelector("#cart-item-count")!;
        this.messageDiv = document.querySelector("#transaction-message")!;
        this.checkoutBtn = document.querySelector("#btn-checkout")!;
        this.clearCartBtn = document.querySelector("#btn-clear-cart")!;
        this.cartForm = document.querySelector("#cart-form")!;

        this.cartForm.addEventListener("submit", (e) => this.handleAddToCart(e));
        this.checkoutBtn.addEventListener("click", () => this.handleCheckout());
        this.clearCartBtn.addEventListener("click", () => this.clearCart());
    }

    async init(): Promise<void> {
        await this.loadProducts();
    }

    private async loadProducts(): Promise<void> {
        try {
            const result = await this.api.productGetAll();
            if (result.success && result.data) {
                this.products = result.data.map(
                    (p: any) => new Product(p.id, p.sku, p.name, p.price, p.stock, p.categoryId, p.description),
                );
                this.productSelect.innerHTML =
                    '<option value="">-- Pilih Produk --</option>' +
                    this.products
                        .filter(p => p.stock > 0)
                        .map(p =>
                            `<option value="${p.id}">${p.sku} - ${p.name} (Stok: ${p.stock})</option>`,
                        )
                        .join("");
            }
        } catch {
            this.showError("Gagal memuat daftar produk.");
        }
    }

    private handleAddToCart(e: Event): void {
        e.preventDefault();
        const productId = Number(this.productSelect.value);
        const quantity = Number(this.quantityInput.value);

        if (!productId) {
            this.showError("Pilih produk terlebih dahulu.");
            return;
        }
        if (quantity < 1) {
            this.showError("Jumlah minimal 1.");
            return;
        }

        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const existing = this.cart.find(c => c.productId === productId);
        const totalQty = (existing?.quantity ?? 0) + quantity;
        if (totalQty > product.stock) {
            this.showError(`Stok ${product.name} tidak cukup (sisa: ${product.stock})`);
            return;
        }

        if (existing) {
            existing.quantity += quantity;
        } else {
            this.cart.push({
                productId: product.id,
                productName: product.name,
                price: product.price,
                quantity,
            });
        }

        this.renderCart();
        this.showSuccess(`${product.name} x${quantity} ditambahkan ke keranjang.`);
    }

    private getSessionUserId(): number {
        try {
            const raw = sessionStorage.getItem("mini_pos_user");
            if (raw) {
                const user = JSON.parse(raw);
                return user.id ?? 1;
            }
        } catch {
            console.warn("[TransactionController] Gagal baca session, fallback userId=1");
        }
        return 1;
    }

    private handleCheckout(): void {
        if (this.cart.length === 0) {
            this.showError("Keranjang kosong.");
            return;
        }

        const userId = this.getSessionUserId();
        const total = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        this.paymentModal.show(total, async (strategy) => {
            const cashReceived = strategy.methodName === "CASH"
                ? (strategy as any).cashReceived ?? total
                : undefined;

            try {
                const result = await this.api.transactionProcess({
                    userId,
                    items: this.cart.map(c => ({ productId: c.productId, quantity: c.quantity })),
                    payment: this.extractPayment(strategy),
                });

                if (result.success) {
                    const t = result.data;
                    const transaction = Transaction.fromRow({
                        id: t.id,
                        code: t.code,
                        userId,
                        items: this.cart.map(c => ({
                            productId: c.productId,
                            productName: c.productName,
                            price: c.price,
                            quantity: c.quantity,
                            subtotal: c.price * c.quantity,
                        })),
                        totalAmount: t.totalAmount,
                        paymentMethod: t.paymentMethod,
                        status: t.status,
                        transactionDate: new Date(t.transactionDate),
                    });
                    this.receiptView.show(transaction);
                    this.clearCart();
                    this.showSuccess(`Transaksi berhasil! Kode: ${t.code}`);
                    await this.loadProducts();
                } else {
                    this.showError("Server error: " + result.error);
                }
            } catch {
                this.showError("Gagal memproses transaksi.");
            }
        });
    }

    private extractPayment(strategy: any): Record<string, unknown> {
        const type = strategy.methodName;
        if (type === "CASH") return { type, cashReceived: strategy.cashReceived ?? 0 };
        if (type === "TRANSFER") return { type, bankName: strategy.bankName ?? "BCA" };
        return { type };
    }

    private clearCart(): void {
        this.cart = [];
        this.renderCart();
    }

    private renderCart(): void {
        if (this.cart.length === 0) {
            this.cartTableBody.innerHTML =
                `<tr><td colspan="5" style="text-align: center;">Keranjang kosong</td></tr>`;
            this.cartTotalEl.textContent = "0";
            this.cartItemCountEl.textContent = "0";
            return;
        }

        const total = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const itemCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);

        this.cartTableBody.innerHTML = this.cart
            .map((item, index) => `
                <tr>
                    <td>${item.productName}</td>
                    <td>Rp ${item.price.toLocaleString("id-ID")}</td>
                    <td>${item.quantity}</td>
                    <td>Rp ${(item.price * item.quantity).toLocaleString("id-ID")}</td>
                    <td>
                        <button class="btn-remove-cart outline secondary" data-index="${index}" style="margin:0;">
                            Hapus
                        </button>
                    </td>
                </tr>
            `)
            .join("");

        this.cartTotalEl.textContent = total.toLocaleString("id-ID");
        this.cartItemCountEl.textContent = String(itemCount);

        this.cartTableBody.querySelectorAll(".btn-remove-cart").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idx = Number((e.currentTarget as HTMLElement).dataset.index);
                this.cart.splice(idx, 1);
                this.renderCart();
            });
        });
    }

    private showSuccess(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "";
        this.messageDiv.setAttribute("role", "alert");
        setTimeout(() => { this.messageDiv.style.display = "none"; }, 3_000);
    }

    private showError(message: string): void {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.style.color = "red";
        setTimeout(() => { this.messageDiv.style.display = "none"; }, 5_000);
    }
}
