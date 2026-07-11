export class PurchaseOrderView {
    tableBody;
    messageDiv;
    listView;
    detailView;
    formContainer;
    form;
    formSupplierSelect;
    formNotesTextarea;
    formItemsBody;
    formTotalSpan;
    addItemBtn;
    cancelFormBtn;
    autoDraftBtn;
    refreshBtn;
    detailCode;
    detailStatus;
    detailSupplier;
    detailNotes;
    detailItemsBody;
    detailTotal;
    detailCreatedAt;
    detailOrderedAt;
    detailReceivedAt;
    detailActions;
    backToListBtn;
    itemRowIndex = 0;
    currentProducts = [];
    currentSuppliers = [];
    formPopulated = false;
    onSave;
    onUpdateStatus;
    onReceive;
    onAutoDraft;
    onViewDetail;
    onLoadSuppliers;
    onLoadProducts;
    constructor(onSave, onUpdateStatus, onReceive, onAutoDraft, onViewDetail, onLoadSuppliers, onLoadProducts) {
        this.onSave = onSave;
        this.onUpdateStatus = onUpdateStatus;
        this.onReceive = onReceive;
        this.onAutoDraft = onAutoDraft;
        this.onViewDetail = onViewDetail;
        this.onLoadSuppliers = onLoadSuppliers;
        this.onLoadProducts = onLoadProducts;
        this.tableBody = document.querySelector("#po-table-body");
        this.messageDiv = document.querySelector("#po-message");
        this.listView = document.querySelector("#po-list-view");
        this.detailView = document.querySelector("#po-detail-view");
        this.formContainer = document.querySelector("#po-form-container");
        this.form = document.querySelector("#po-form");
        this.formSupplierSelect = document.querySelector("#po-supplier-select");
        this.formNotesTextarea = document.querySelector("#po-notes");
        this.formItemsBody = document.querySelector("#po-form-items-body");
        this.formTotalSpan = document.querySelector("#po-form-total");
        this.addItemBtn = document.querySelector("#po-add-item-btn");
        this.cancelFormBtn = document.querySelector("#po-cancel-form-btn");
        this.autoDraftBtn = document.querySelector("#po-auto-draft-btn");
        this.refreshBtn = document.querySelector("#po-refresh-btn");
        this.detailCode = document.querySelector("#po-detail-code");
        this.detailStatus = document.querySelector("#po-detail-status");
        this.detailSupplier = document.querySelector("#po-detail-supplier");
        this.detailNotes = document.querySelector("#po-detail-notes");
        this.detailItemsBody = document.querySelector("#po-detail-items-body");
        this.detailTotal = document.querySelector("#po-detail-total");
        this.detailCreatedAt = document.querySelector("#po-detail-created-at");
        this.detailOrderedAt = document.querySelector("#po-detail-ordered-at");
        this.detailReceivedAt = document.querySelector("#po-detail-received-at");
        this.detailActions = document.querySelector("#po-detail-actions");
        this.backToListBtn = document.querySelector("#po-back-to-list");
        // Bind events
        this.form.addEventListener("submit", (e) => this.handleSubmit(e));
        this.addItemBtn.addEventListener("click", () => this.addItemRow());
        this.cancelFormBtn.addEventListener("click", () => this.resetForm());
        this.backToListBtn.addEventListener("click", () => this.showListView());
        this.autoDraftBtn.addEventListener("click", () => this.onAutoDraft());
        this.refreshBtn.addEventListener("click", () => {
            // Trigger a page re-init via custom event
            document.dispatchEvent(new CustomEvent("po-refresh"));
        });
        this.formContainer.addEventListener("toggle", () => {
            if (this.formContainer.open && !this.formPopulated) {
                this.loadFormData();
            }
        });
    }
    // ──────────────── PUBLIC API ────────────────
    renderPOList(pos) {
        if (pos.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center;">
                        Belum ada purchase order
                    </td>
                </tr>`;
            return;
        }
        this.tableBody.innerHTML = pos
            .map((po) => {
            const statusStr = String(po.status ?? "DRAFT");
            const statusBadge = this.getStatusBadge(statusStr);
            const total = Number(po.totalAmount ?? 0);
            const dateStr = po.createdAt
                ? new Date(String(po.createdAt)).toLocaleDateString("id-ID")
                : "-";
            const actions = this.buildListActions(po);
            return `
                <tr data-id="${po.id}">
                    <td><strong>${this.escapeHtml(String(po.code ?? ""))}</strong></td>
                    <td>${this.escapeHtml(String(po.supplierName ?? "-"))}</td>
                    <td>${statusBadge}</td>
                    <td>Rp ${total.toLocaleString("id-ID")}</td>
                    <td>${dateStr}</td>
                    <td>
                        <div class="grid" style="gap: 0.5rem;">
                            <button class="btn-po-view outline" data-id="${po.id}" style="margin:0;">
                                Lihat Detail
                            </button>
                            ${actions}
                        </div>
                    </td>
                </tr>`;
        })
            .join("");
        this.bindRowEvents();
    }
    renderDetail(po) {
        this.listView.style.display = "none";
        this.detailView.style.display = "block";
        const statusStr = String(po.status ?? "DRAFT");
        const total = Number(po.totalAmount ?? 0);
        this.detailCode.textContent = String(po.code ?? "");
        this.detailStatus.textContent = statusStr;
        this.detailStatus.className = `po-status-badge status-${statusStr.toLowerCase()}`;
        this.detailSupplier.textContent = String(po.supplierName ?? "-");
        this.detailNotes.textContent = String(po.notes ?? "-") || "-";
        this.detailTotal.textContent = `Rp ${total.toLocaleString("id-ID")}`;
        this.detailCreatedAt.textContent = po.createdAt
            ? new Date(String(po.createdAt)).toLocaleString("id-ID")
            : "-";
        this.detailOrderedAt.textContent = po.orderedAt
            ? new Date(String(po.orderedAt)).toLocaleString("id-ID")
            : "-";
        this.detailReceivedAt.textContent = po.receivedAt
            ? new Date(String(po.receivedAt)).toLocaleString("id-ID")
            : "-";
        // Render items
        const items = po.items ?? [];
        if (items.length > 0) {
            this.detailItemsBody.innerHTML = items
                .map((item) => {
                const qty = Number(item.quantity ?? 0);
                const unitPrice = Number(item.unitPrice ?? 0);
                const subtotal = Number(item.subtotal ?? 0);
                return `
                    <tr>
                        <td>${this.escapeHtml(String(item.productName ?? ""))}</td>
                        <td>${qty}</td>
                        <td>Rp ${unitPrice.toLocaleString("id-ID")}</td>
                        <td>Rp ${subtotal.toLocaleString("id-ID")}</td>
                    </tr>`;
            })
                .join("");
        }
        else {
            this.detailItemsBody.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center;">Tidak ada item</td>
                </tr>`;
        }
        // Render action buttons in detail header
        this.detailActions.innerHTML = this.buildDetailActions(po);
        this.bindDetailEvents(po);
    }
    showListView() {
        this.detailView.style.display = "none";
        this.listView.style.display = "block";
        this.formContainer.open = false;
    }
    showCreateForm(suppliers, products) {
        this.currentSuppliers = suppliers;
        this.currentProducts = products;
        this.detailView.style.display = "none";
        this.listView.style.display = "block";
        // Populate supplier select
        this.formSupplierSelect.innerHTML =
            '<option value="">-- Pilih Supplier --</option>' +
                suppliers
                    .map((s) => `<option value="${s.id}">${this.escapeHtml(s.name)}</option>`)
                    .join("");
        // Reset and open form
        this.resetForm();
        this.formContainer.open = true;
        this.formContainer.scrollIntoView({ behavior: "smooth" });
        this.formPopulated = true;
        // Add first empty row
        this.addItemRow();
    }
    showSuccess(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "success";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 3_000);
    }
    showError(message) {
        this.messageDiv.textContent = message;
        this.messageDiv.style.display = "block";
        this.messageDiv.className = "error";
        setTimeout(() => {
            this.messageDiv.style.display = "none";
        }, 5_000);
    }
    showReceipt(po) {
        const items = po.items ?? [];
        const itemsHtml = items
            .map((item) => {
            const qty = Number(item.quantity ?? 0);
            const unitPrice = Number(item.unitPrice ?? 0);
            const subtotal = Number(item.subtotal ?? 0);
            return `
                <tr>
                    <td>${this.escapeHtml(String(item.productName ?? ""))}</td>
                    <td style="text-align:center;">${qty}</td>
                    <td style="text-align:right;">Rp ${unitPrice.toLocaleString("id-ID")}</td>
                    <td style="text-align:right;">Rp ${subtotal.toLocaleString("id-ID")}</td>
                </tr>`;
        })
            .join("");
        const total = Number(po.totalAmount ?? 0);
        const overlay = document.createElement("div");
        overlay.className = "po-receipt-overlay";
        overlay.innerHTML = `
            <div class="po-receipt-modal">
                <article>
                    <header>
                        <h3>Barang Diterima</h3>
                        <p>Purchase Order: ${this.escapeHtml(String(po.code ?? ""))}</p>
                    </header>
                    <p><strong>Supplier:</strong> ${this.escapeHtml(String(po.supplierName ?? "-"))}</p>
                    <p><strong>Tanggal Terima:</strong> ${po.receivedAt
            ? new Date(String(po.receivedAt)).toLocaleString("id-ID")
            : new Date().toLocaleString("id-ID")}</p>
                    <table role="grid">
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th>Qty</th>
                                <th>Harga Satuan</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>${itemsHtml}</tbody>
                        <tfoot>
                            <tr>
                                <td colspan="3" style="text-align:right;"><strong>Total:</strong></td>
                                <td style="text-align:right;"><strong>Rp ${total.toLocaleString("id-ID")}</strong></td>
                            </tr>
                        </tfoot>
                    </table>
                    <footer style="display:flex;gap:0.5rem;justify-content:flex-end;">
                        <button class="po-receipt-close outline">Tutup</button>
                        <button class="po-receipt-print">Cetak</button>
                    </footer>
                </article>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.querySelector(".po-receipt-close")?.addEventListener("click", () => {
            overlay.remove();
        });
        overlay.querySelector(".po-receipt-print")?.addEventListener("click", () => {
            window.print();
        });
    }
    resetForm() {
        this.form.reset();
        this.formItemsBody.innerHTML = "";
        this.itemRowIndex = 0;
        this.formTotalSpan.textContent = "Rp 0";
        this.formContainer.open = false;
        this.formPopulated = false;
    }
    populateFormDropdowns(suppliers, products) {
        this.currentSuppliers = suppliers;
        this.currentProducts = products;
        this.formSupplierSelect.innerHTML =
            '<option value="">-- Pilih Supplier --</option>' +
                suppliers
                    .map((s) => `<option value="${s.id}">${this.escapeHtml(s.name)}</option>`)
                    .join("");
    }
    // ──────────────── PRIVATE ────────────────
    getStatusBadge(status) {
        const cls = `po-status-badge status-${status.toLowerCase()}`;
        return `<span class="${cls}">${this.escapeHtml(status)}</span>`;
    }
    buildListActions(po) {
        const id = po.id;
        const status = String(po.status ?? "DRAFT");
        let html = "";
        if (status === "DRAFT") {
            html += `<button class="btn-po-status outline" data-id="${id}" data-status="ORDERED" style="margin:0;">Pesan</button>`;
        }
        else if (status === "ORDERED") {
            html += `<button class="btn-po-status outline secondary" data-id="${id}" data-status="CANCELLED" style="margin:0;">Batalkan</button>`;
            html += `<button class="btn-po-receive outline" data-id="${id}" style="margin:0;">Terima Barang</button>`;
        }
        return html;
    }
    buildDetailActions(po) {
        const id = po.id;
        const status = String(po.status ?? "DRAFT");
        let html = "";
        if (status === "DRAFT") {
            html += `<button class="po-detail-btn-status outline" data-id="${id}" data-status="ORDERED">Pesan (Ubah Status)</button>`;
        }
        else if (status === "ORDERED") {
            html += `<button class="po-detail-btn-status outline secondary" data-id="${id}" data-status="CANCELLED">Batalkan</button>`;
            html += `<button class="po-detail-btn-receive outline" data-id="${id}" style="margin-left:0.5rem;">Terima Barang</button>`;
        }
        return html;
    }
    addItemRow(productId, qty, price) {
        const index = this.itemRowIndex++;
        const tr = document.createElement("tr");
        tr.dataset.index = String(index);
        // Build product options
        let productOptions = '<option value="">-- Pilih Produk --</option>';
        for (const p of this.currentProducts) {
            const selected = p.id === productId ? " selected" : "";
            const label = `${p.name} (Rp ${p.price.toLocaleString("id-ID")})`;
            productOptions += `<option value="${p.id}"${selected}>${this.escapeHtml(label)}</option>`;
        }
        tr.innerHTML = `
            <td>
                <select class="po-item-product" data-index="${index}" required style="width:100%;">
                    ${productOptions}
                </select>
            </td>
            <td>
                <input type="number" class="po-item-qty" data-index="${index}" min="1" value="${qty ?? 1}" required style="width:80px;">
            </td>
            <td>
                <input type="number" class="po-item-price" data-index="${index}" min="0" step="100" value="${price ?? 0}" required style="width:120px;">
            </td>
            <td>
                <span class="po-item-subtotal" data-index="${index}">Rp 0</span>
            </td>
            <td>
                <button type="button" class="po-item-remove outline secondary" data-index="${index}" style="margin:0;padding:0.25rem 0.5rem;">Hapus</button>
            </td>
        `;
        this.formItemsBody.appendChild(tr);
        // Bind per-row events
        const qtyInput = tr.querySelector(".po-item-qty");
        const priceInput = tr.querySelector(".po-item-price");
        const removeBtn = tr.querySelector(".po-item-remove");
        const recalc = () => this.calculateFormTotal();
        qtyInput.addEventListener("input", recalc);
        priceInput.addEventListener("input", recalc);
        removeBtn.addEventListener("click", () => {
            tr.remove();
            this.calculateFormTotal();
        });
    }
    calculateFormTotal() {
        let total = 0;
        const rows = this.formItemsBody.querySelectorAll("tr");
        for (const row of rows) {
            const qty = Number(row.querySelector(".po-item-qty")?.value ?? 0);
            const price = Number(row.querySelector(".po-item-price")?.value ?? 0);
            const subtotal = qty * price;
            const subSpan = row.querySelector(".po-item-subtotal");
            if (subSpan) {
                subSpan.textContent = `Rp ${subtotal.toLocaleString("id-ID")}`;
            }
            total += subtotal;
        }
        this.formTotalSpan.textContent = `Rp ${total.toLocaleString("id-ID")}`;
    }
    async loadFormData() {
        try {
            const suppliers = await this.onLoadSuppliers();
            const products = await this.onLoadProducts();
            this.showCreateForm(suppliers, products);
        }
        catch {
            this.showError("Gagal memuat data untuk form.");
        }
    }
    handleSubmit(e) {
        e.preventDefault();
        const supplierId = Number(this.formSupplierSelect.value);
        if (!supplierId) {
            this.showError("Silakan pilih supplier");
            return;
        }
        const notes = this.formNotesTextarea.value.trim();
        const itemRows = this.formItemsBody.querySelectorAll("tr");
        const items = [];
        for (const row of itemRows) {
            const productSelect = row.querySelector(".po-item-product");
            const qtyInput = row.querySelector(".po-item-qty");
            const priceInput = row.querySelector(".po-item-price");
            const productId = Number(productSelect?.value);
            if (!productId)
                continue;
            const product = this.currentProducts.find((p) => p.id === productId);
            const quantity = Number(qtyInput?.value ?? 0);
            const unitPrice = Number(priceInput?.value ?? 0);
            if (quantity <= 0 || unitPrice <= 0)
                continue;
            items.push({
                productId,
                productName: product ? product.name : "",
                quantity,
                unitPrice,
            });
        }
        if (items.length === 0) {
            this.showError("Minimal satu item harus ditambahkan");
            return;
        }
        this.onSave({ supplierId, notes, items });
    }
    bindRowEvents() {
        // View detail
        this.tableBody.querySelectorAll(".btn-po-view").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                this.onViewDetail(id);
            });
        });
        // Update status
        this.tableBody.querySelectorAll(".btn-po-status").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const el = e.currentTarget;
                const id = Number(el.dataset.id);
                const status = el.dataset.status ?? "";
                const msg = status === "ORDERED"
                    ? "Pesan PO ini? Stok akan diperbarui saat diterima."
                    : "Batalkan PO ini?";
                if (confirm(msg)) {
                    this.onUpdateStatus(id, status);
                }
            });
        });
        // Receive
        this.tableBody.querySelectorAll(".btn-po-receive").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const id = Number(e.currentTarget.dataset.id);
                if (confirm("Terima barang untuk PO ini? Stok akan ditambahkan.")) {
                    this.onReceive(id);
                }
            });
        });
    }
    bindDetailEvents(po) {
        const id = Number(po.id);
        this.detailActions.querySelector(".po-detail-btn-status")?.addEventListener("click", (e) => {
            const el = e.currentTarget;
            const status = el.dataset.status ?? "";
            const msg = status === "ORDERED"
                ? "Pesan PO ini? Stok akan diperbarui saat diterima."
                : "Batalkan PO ini?";
            if (confirm(msg)) {
                this.onUpdateStatus(id, status);
            }
        });
        this.detailActions.querySelector(".po-detail-btn-receive")?.addEventListener("click", () => {
            if (confirm("Terima barang untuk PO ini? Stok akan ditambahkan.")) {
                this.onReceive(id);
            }
        });
    }
    escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }
}
//# sourceMappingURL=PurchaseOrderView.js.map