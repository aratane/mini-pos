import { PurchaseOrder, type PurchaseOrderItem, type POStatus } from "../models/PurchaseOrder.js";
import { DatabaseConnection, type SqlJsDatabase } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";

interface PurchaseOrderRow {
    id: number;
    po_code: string;
    supplier_id: number;
    status: string;
    total_amount: number;
    notes: string;
    created_by: number;
    received_by: number | null;
    ordered_at: string | null;
    received_at: string | null;
    created_at: string;
}

interface POItemRow {
    id: number;
    po_id: number;
    product_id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
}

interface CreatePOInput {
    supplierId: number;
    items: Array<{
        productId: number;
        productName: string;
        quantity: number;
        unitPrice: number;
    }>;
    notes?: string;
    createdBy: number;
}

/**
 * Purchase Order Repository — akses data PO melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 */
export class PurchaseOrderRepository {
    private db: SqlJsDatabase;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * Ambil semua purchase order dengan informasi supplier.
     */
    findAll(): PurchaseOrder[] {
        const rows = this.db
            .prepare(
                `SELECT po.*, s.name as supplier_name
                 FROM purchase_orders po
                 JOIN suppliers s ON po.supplier_id = s.id
                 ORDER BY po.created_at DESC`
            )
            .all() as (PurchaseOrderRow & { supplier_name: string })[];
        return rows.map(row => {
            const items = this.findItemsByPOId(row.id);
            return this.mapToPurchaseOrder(row, items);
        });
    }

    /**
     * Cari purchase order berdasarkan ID.
     * @throws NotFoundError jika PO tidak ditemukan
     */
    findById(id: number): PurchaseOrder {
        const row = this.db
            .prepare(
                `SELECT po.*, s.name as supplier_name
                 FROM purchase_orders po
                 JOIN suppliers s ON po.supplier_id = s.id
                 WHERE po.id = ?`
            )
            .get(id) as (PurchaseOrderRow & { supplier_name: string }) | undefined;

        if (!row) {
            throw new NotFoundError(`Purchase Order #${id} tidak ditemukan`);
        }

        const items = this.findItemsByPOId(id);
        return this.mapToPurchaseOrder(row, items);
    }

    /**
     * Cari purchase order berdasarkan supplier.
     */
    findBySupplierId(supplierId: number): PurchaseOrder[] {
        const rows = this.db
            .prepare(
                `SELECT po.*, s.name as supplier_name
                 FROM purchase_orders po
                 JOIN suppliers s ON po.supplier_id = s.id
                 WHERE po.supplier_id = ?
                 ORDER BY po.created_at DESC`
            )
            .all(supplierId) as (PurchaseOrderRow & { supplier_name: string })[];
        return rows.map(row => {
            const items = this.findItemsByPOId(row.id);
            return this.mapToPurchaseOrder(row, items);
        });
    }

    /**
     * Cari purchase order berdasarkan status.
     */
    findByStatus(status: POStatus): PurchaseOrder[] {
        const rows = this.db
            .prepare(
                `SELECT po.*, s.name as supplier_name
                 FROM purchase_orders po
                 JOIN suppliers s ON po.supplier_id = s.id
                 WHERE po.status = ?
                 ORDER BY po.created_at DESC`
            )
            .all(status) as (PurchaseOrderRow & { supplier_name: string })[];
        return rows.map(row => {
            const items = this.findItemsByPOId(row.id);
            return this.mapToPurchaseOrder(row, items);
        });
    }

    /**
     * Buat purchase order baru beserta items.
     * Menggunakan database transaction untuk atomicity.
     * @throws ValidationError jika items kosong
     * @throws DatabaseError jika operasi database gagal
     */
    create(po: CreatePOInput): PurchaseOrder {
        if (!po.items || po.items.length === 0) {
            throw new ValidationError("Purchase order harus memiliki minimal satu item");
        }

        const total = po.items.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0
        );

        try {
            const insertPO = this.db.transaction(() => {
                const code = this.generatePOCode();
                const result = this.db
                    .prepare(
                        `INSERT INTO purchase_orders (po_code, supplier_id, status, total_amount, notes, created_by)
                         VALUES (?, ?, 'DRAFT', ?, ?, ?)`
                    )
                    .run(code, po.supplierId, total, po.notes ?? "", po.createdBy);

                const poId = result.lastInsertRowid as number;

                const insertItem = this.db.prepare(
                    `INSERT INTO po_items (po_id, product_id, product_name, quantity, unit_price, subtotal)
                     VALUES (?, ?, ?, ?, ?, ?)`
                );

                for (const item of po.items) {
                    const subtotal = item.quantity * item.unitPrice;
                    insertItem.run(
                        poId,
                        item.productId,
                        item.productName,
                        item.quantity,
                        item.unitPrice,
                        subtotal
                    );
                }

                return poId;
            });

            const id = insertPO();
            return this.findById(id);
        } catch (err: unknown) {
            if (err instanceof ValidationError) throw err;
            throw new DatabaseError(
                "Gagal menyimpan purchase order",
                err instanceof Error ? err : undefined
            );
        }
    }

    /**
     * Update status purchase order.
     * Validasi state transition menggunakan model PurchaseOrder.
     * @throws ValidationError jika transisi status tidak valid
     */
    updateStatus(id: number, status: POStatus, userId?: number): PurchaseOrder {
        const po = this.findById(id);

        // Gunakan model untuk validasi state transition
        try {
            po.setStatus(status, userId);
        } catch (err: unknown) {
            throw new ValidationError(
                err instanceof Error
                    ? err.message
                    : `Tidak dapat mengubah status ke ${status}`
            );
        }

        if (status === "ORDERED") {
            this.db
                .prepare(
                    `UPDATE purchase_orders SET status = ?, ordered_at = datetime('now') WHERE id = ?`
                )
                .run(status, id);
        } else if (status === "RECEIVED") {
            this.db
                .prepare(
                    `UPDATE purchase_orders SET status = ?, received_by = ?, received_at = datetime('now') WHERE id = ?`
                )
                .run(status, userId ?? null, id);
        } else {
            this.db
                .prepare(`UPDATE purchase_orders SET status = ? WHERE id = ?`)
                .run(status, id);
        }

        return this.findById(id);
    }

    /**
     * Terima purchase order — atomically update PO status, update stok produk,
     * dan buat catatan stock movement.
     * @throws ValidationError jika PO tidak berstatus ORDERED
     * @throws DatabaseError jika operasi database gagal
     */
    receiveItems(id: number, receivedBy: number): PurchaseOrder {
        const po = this.findById(id);

        if (po.status !== "ORDERED") {
            throw new ValidationError("PO harus berstatus ORDERED untuk diterima");
        }

        try {
            const receive = this.db.transaction(() => {
                // Update PO status + received info
                this.db
                    .prepare(
                        `UPDATE purchase_orders SET status = 'RECEIVED', received_by = ?, received_at = datetime('now') WHERE id = ?`
                    )
                    .run(receivedBy, id);

                // Untuk setiap item: update stok dan buat stock movement
                for (const item of po.items) {
                    const productRow = this.db
                        .prepare(`SELECT stock, name FROM products WHERE id = ?`)
                        .get(item.productId) as
                        | { stock: number; name: string }
                        | undefined;

                    if (!productRow) {
                        throw new ValidationError(
                            `Product ID ${item.productId} tidak ditemukan`
                        );
                    }

                    const oldStock = productRow.stock;
                    const newStock = oldStock + item.quantity;

                    this.db
                        .prepare(`UPDATE products SET stock = ? WHERE id = ?`)
                        .run(newStock, item.productId);

                    this.db
                        .prepare(
                            `INSERT INTO stock_movements (product_id, product_name, movement_type, quantity, reason, reference_id, reference_type, created_by, stock_before, stock_after)
                             VALUES (?, ?, 'IN', ?, ?, ?, 'PURCHASE', ?, ?, ?)`
                        )
                        .run(
                            item.productId,
                            item.productName,
                            item.quantity,
                            `Penerimaan PO ${po.code}`,
                            id,
                            receivedBy,
                            oldStock,
                            newStock
                        );
                }
            });

            receive();
            return this.findById(id);
        } catch (err: unknown) {
            if (err instanceof ValidationError) throw err;
            throw new DatabaseError(
                "Gagal menerima purchase order",
                err instanceof Error ? err : undefined
            );
        }
    }

    /**
     * Cari purchase order berstatus DRAFT atau ORDERED yang mengandung product tertentu.
     * Digunakan oleh AutoPurchaseObserver untuk mengecek draft yang sudah ada.
     */
    findDraftPOsByProductId(productId: number): PurchaseOrder[] {
        const rows = this.db
            .prepare(
                `SELECT DISTINCT po.id FROM purchase_orders po
                 JOIN po_items pi ON pi.po_id = po.id
                 WHERE pi.product_id = ? AND po.status IN ('DRAFT', 'ORDERED')`
            )
            .all(productId) as { id: number }[];
        return rows.map(row => this.findById(row.id));
    }

    /**
     * Ambil semua item untuk suatu PO.
     */
    private findItemsByPOId(poId: number): PurchaseOrderItem[] {
        const rows = this.db
            .prepare("SELECT * FROM po_items WHERE po_id = ?")
            .all(poId) as POItemRow[];
        return rows.map(row => ({
            productId: row.product_id,
            productName: row.product_name,
            quantity: row.quantity,
            unitPrice: row.unit_price,
            subtotal: row.subtotal,
        }));
    }

    /**
     * Mapping dari database row + items ke domain object PurchaseOrder.
     */
    private mapToPurchaseOrder(
        row: PurchaseOrderRow,
        items: PurchaseOrderItem[]
    ): PurchaseOrder {
        return PurchaseOrder.fromRowWithItems({
            id: row.id,
            code: row.po_code,
            supplierId: row.supplier_id,
            totalAmount: row.total_amount,
            notes: row.notes,
            createdBy: row.created_by,
            receivedBy: row.received_by,
            status: row.status as POStatus,
            orderedAt: row.ordered_at,
            receivedAt: row.received_at,
            createdAt: row.created_at,
            items,
        });
    }

    /**
     * Generate kode PO unik: PO-{YYYYMMDD}-{XXXX}
     * Memastikan tidak ada duplikasi dengan mengecek database.
     */
    private generatePOCode(): string {
        const now = new Date();
        const yyyy = now.getFullYear().toString();
        const mm = (now.getMonth() + 1).toString().padStart(2, "0");
        const dd = now.getDate().toString().padStart(2, "0");
        const dateStr = `${yyyy}${mm}${dd}`;
        let code: string;
        do {
            const rand = Math.floor(1000 + Math.random() * 9000);
            code = `PO-${dateStr}-${rand.toString().padStart(4, "0")}`;
        } while (
            this.db
                .prepare("SELECT 1 FROM purchase_orders WHERE po_code = ?")
                .get(code)
        );
        return code;
    }
}
