import { PaymentFactory } from "../strategies/PaymentFactory.js";
import type { PaymentStrategy } from "../interfaces/PaymentStrategy.js";

// ---------- helpers ----------

function generatePaymentCode(prefix: string): string {
    const rand = Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${rand}`;
}

function generateVANumber(bank: string): string {
    const bankPrefixes: Record<string, string> = {
        BCA: "141",
        BNI: "009",
        BRI: "002",
        MANDIRI: "888",
    };
    const prefix = bankPrefixes[bank] ?? "999";
    const random = Math.floor(1000000000 + Math.random() * 9000000000);
    return `${prefix}${random}`;
}

function formatRupiah(n: number): string {
    return `Rp ${n.toLocaleString("id-ID")}`;
}

// ---------- QR Code placeholder generator ----------

function generateQRPlaceholder(paymentCode: string): string {
    // Simulated QR matrix — a pseudo-random block pattern
    const seed = paymentCode.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const rows = 11;
    const cols = 11;
    const cells: boolean[][] = Array.from({ length: rows }, () => []);
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const row = cells[r]!;
            // fixed border + position markers
            if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
                row[c] = true;
            } else if ((r < 4 && c < 4) || (r < 4 && c > cols - 5) || (r > rows - 5 && c < 4)) {
                row[c] = (r + c) % 2 === 0 || r === 0 || c === 0 || r === 3 || c === 3;
            } else {
                row[c] = ((r * 7 + c * 13 + seed) % 5) > 2;
            }
        }
    }
    return cells
        .map(row =>
            row.map(cell => (cell ? "██" : "  ")).join("")
        )
        .join("\n");
}

// ---------- component renderers ----------

function renderQRISContent(totalAmount: number, paymentCode: string): string {
    return `
<div style="text-align: center; padding: 0.5rem 0;">
    <p style="font-size: 0.8rem; color: var(--pico-muted-color, #666);">
        Scan QRIS berikut untuk membayar
    </p>
    <div style="display: inline-block; background: #fff; padding: 0.75rem; border-radius: 8px;
        box-shadow: 0 0 0 1px var(--pico-muted-border-color, #ddd); margin: 0.5rem 0;">
        <pre style="font-size: 0.35rem; line-height: 1; color: #000; margin: 0; font-family: monospace;
            letter-spacing: 0;">${generateQRPlaceholder(paymentCode)}</pre>
    </div>
    <p style="font-family: monospace; font-size: 0.85rem; margin: 0.25rem 0;">
        ID: <strong>${paymentCode}</strong>
    </p>
    <p style="font-size: 0.85rem; margin: 0.25rem 0;">
        Merchant: <strong>Mini POS</strong>
    </p>
    <p style="font-size: 1.1rem; font-weight: bold; margin: 0.5rem 0;">
        ${formatRupiah(totalAmount)}
    </p>
    <p style="font-size: 0.75rem; color: var(--pico-muted-color, #666);">
        Batas waktu: 5 menit
    </p>
    <button id="btn-pay-qris" class="contrast" style="margin-top: 0.5rem; width: 100%;">
        Sudah Dibayar
    </button>
</div>`;
}

function renderTransferContent(totalAmount: number, bank: string, vaNumber: string): string {
    return `
<div style="padding: 0.5rem 0;">
    <p style="font-size: 0.85rem; margin: 0 0 0.75rem 0;">
        Transfer ke Virtual Account berikut:
    </p>
    <div style="background: var(--pico-card-background-color, #f8f8f8);
        border-radius: 8px; padding: 1rem; margin-bottom: 0.75rem;
        box-shadow: 0 0 0 1px var(--pico-muted-border-color, #ddd);">
        <p style="font-size: 0.75rem; margin: 0 0 0.25rem 0; color: var(--pico-muted-color, #666);">
            Bank ${bank}
        </p>
        <p style="font-family: monospace; font-size: 1.35rem; font-weight: bold; margin: 0.25rem 0;
            letter-spacing: 2px; color: var(--pico-primary, #0066cc);">
            ${vaNumber}
        </p>
        <p style="font-size: 0.85rem; margin: 0.25rem 0;">
            a.n. <strong>Mini POS</strong>
        </p>
        <p style="font-size: 0.85rem; margin: 0.25rem 0;">
            Total: <strong>${formatRupiah(totalAmount)}</strong>
        </p>
    </div>
    <p style="font-size: 0.75rem; color: var(--pico-muted-color, #666); margin-bottom: 0.5rem;">
        Transfer sebelum batas waktu. Klik "Cek Pembayaran" setelah transfer.
    </p>
    <button id="btn-pay-transfer" class="contrast" style="width: 100%;">
        Cek Pembayaran
    </button>
</div>`;
}

// ---------- Modal ----------

export class PaymentModal {
    private modalEl: HTMLDialogElement | null = null;
    private onConfirm: ((strategy: PaymentStrategy) => void) | null = null;
    private totalAmount = 0;

    show(totalAmount: number, onConfirm: (strategy: PaymentStrategy) => void): void {
        this.totalAmount = totalAmount;
        this.onConfirm = onConfirm;

        this.modalEl = document.createElement("dialog");
        this.modalEl.id = "payment-modal";
        this.modalEl.innerHTML = `
<article style="min-width: 400px;">
    <header>
        <h3>Pembayaran</h3>
        <p>Total: <strong>Rp ${totalAmount.toLocaleString("id-ID")}</strong></p>
    </header>
    <div>
        <p>Pilih metode pembayaran:</p>

        <!-- CASH -->
        <details open>
            <summary role="button" class="outline secondary" style="margin-bottom: 0;">Tunai (Cash)</summary>
            <div style="padding-top: 0.5rem;">
                <label>
                    Uang Diterima (Rp)
                    <input type="number" id="cash-received" min="${totalAmount}"
                        placeholder="Masukkan jumlah uang" />
                </label>
                <p id="cash-change" style="font-weight: bold;"></p>
                <button id="btn-pay-cash" class="contrast" style="width: 100%;">Bayar Tunai</button>
            </div>
        </details>

        <!-- QRIS -->
        <details id="details-qris">
            <summary role="button" class="outline secondary" style="margin-bottom: 0;">QRIS</summary>
            <div id="qris-container">${renderQRISContent(totalAmount, generatePaymentCode("QR"))}</div>
        </details>

        <!-- TRANSFER -->
        <details id="details-transfer">
            <summary role="button" class="outline secondary" style="margin-bottom: 0;">Transfer Bank</summary>
            <div id="transfer-container">
                <label style="margin-top: 0.5rem;">
                    Pilih Bank
                    <select id="transfer-bank">
                        <option value="BCA">BCA</option>
                        <option value="BNI">BNI</option>
                        <option value="BRI">BRI</option>
                        <option value="MANDIRI">Mandiri</option>
                    </select>
                </label>
                <div id="transfer-va-display">
                    ${renderTransferContent(totalAmount, "BCA", generateVANumber("BCA"))}
                </div>
            </div>
        </details>
    </div>
    <footer>
        <button id="btn-cancel-payment" class="outline secondary" style="width: 100%;">Batal</button>
    </footer>
</article>`;

        document.body.appendChild(this.modalEl);
        this.modalEl.showModal();

        this.attachCashHandlers(totalAmount);
        this.attachQRISHandlers();
        this.attachTransferHandlers(totalAmount);
        this.attachCancelHandler();
    }

    // ---------- CASH ----------

    private attachCashHandlers(totalAmount: number): void {
        const cashInput = this.modalEl!.querySelector("#cash-received") as HTMLInputElement;
        const cashChange = this.modalEl!.querySelector("#cash-change") as HTMLElement;

        cashInput.addEventListener("input", () => {
            const received = Number(cashInput.value);
            if (received >= totalAmount) {
                const change = received - totalAmount;
                cashChange.textContent = `Kembalian: ${formatRupiah(change)}`;
                cashChange.style.color = "green";
            } else {
                cashChange.textContent = "Uang belum cukup";
                cashChange.style.color = "red";
            }
        });

        this.modalEl!.querySelector("#btn-pay-cash")!.addEventListener("click", () => {
            const received = Number(cashInput.value);
            if (received < totalAmount) {
                alert("Uang tidak cukup!");
                return;
            }
            const strategy = PaymentFactory.create("CASH", { cashReceived: received });
            this.close();
            this.onConfirm?.(strategy);
        });
    }

    // ---------- QRIS ----------

    private attachQRISHandlers(): void {
        const details = this.modalEl!.querySelector("#details-qris")!;

        // Re-generate QR code every time the section is opened
        details.addEventListener("toggle", () => {
            if ((details as HTMLDetailsElement).open) {
                const container = this.modalEl!.querySelector("#qris-container")!;
                const code = generatePaymentCode("QR");
                container.innerHTML = renderQRISContent(this.totalAmount, code);
                this.attachQRISPayHandler(container);
            }
        });

        // Initial attach (first render)
        const initialContainer = this.modalEl!.querySelector("#qris-container")!;
        this.attachQRISPayHandler(initialContainer);
    }

    private attachQRISPayHandler(container: Element): void {
        const btn = container.querySelector("#btn-pay-qris") as HTMLButtonElement;
        if (!btn) return;
        btn.addEventListener("click", () => {
            btn.disabled = true;
            btn.textContent = "Memverifikasi...";
            // Simulate 1.5s payment verification
            setTimeout(() => {
                const strategy = PaymentFactory.create("QRIS");
                this.close();
                this.onConfirm?.(strategy);
            }, 1_500);
        });
    }

    // ---------- TRANSFER ----------

    private attachTransferHandlers(totalAmount: number): void {
        const details = this.modalEl!.querySelector("#details-transfer")!;
        const bankSelect = this.modalEl!.querySelector("#transfer-bank") as HTMLSelectElement;
        const vaDisplay = this.modalEl!.querySelector("#transfer-va-display")!;

        const refreshVA = () => {
            const bank = bankSelect.value;
            const va = generateVANumber(bank);
            vaDisplay.innerHTML = renderTransferContent(totalAmount, bank, va);
            this.attachTransferPayHandler();
        };

        bankSelect.addEventListener("change", refreshVA);

        details.addEventListener("toggle", () => {
            if ((details as HTMLDetailsElement).open) {
                refreshVA();
            }
        });

        this.attachTransferPayHandler();
    }

    private attachTransferPayHandler(): void {
        const btn = this.modalEl!.querySelector("#btn-pay-transfer") as HTMLButtonElement;
        if (!btn) return;
        btn.addEventListener("click", () => {
            btn.disabled = true;
            btn.textContent = "Memeriksa pembayaran...";
            // Simulate 2s bank verification delay
            setTimeout(() => {
                const bank = (this.modalEl!.querySelector("#transfer-bank") as HTMLSelectElement).value;
                const strategy = PaymentFactory.create("TRANSFER", { bankName: bank });
                this.close();
                this.onConfirm?.(strategy);
            }, 2_000);
        });
    }

    // ---------- CANCEL ----------

    private attachCancelHandler(): void {
        this.modalEl!.querySelector("#btn-cancel-payment")!.addEventListener("click", () => {
            this.close();
        });
    }

    close(): void {
        if (this.modalEl) {
            this.modalEl.close();
            this.modalEl.remove();
            this.modalEl = null;
        }
    }
}
