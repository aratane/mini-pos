import { StockMovement } from "../models/StockMovement.js";
import { DatabaseConnection, type SqlJsDatabase } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";

interface StockMovementRow {
    id: number;
    product_id: number;
    product_name: string;
    movement_type: string;
    quantity: number;
    reason: string;
    reference_id: number | null;
    reference_type: string;
    created_by: number;
    stock_before: number;
    stock_after: number;
    created_at: string;
}

interface CreateStockMovementData {
    productId: number;
    productName: string;
    movementType: string;
    quantity: number;
    reason: string;
    referenceId?: number;
    referenceType: string;
    createdBy: number;
    stockBefore: number;
    stockAfter: number;
}

/**
 * StockMovement Repository — audit trail stok yang immutable.
 * Semua catatan pergerakan stok bersifat read-only setelah dibuat.
 */
export class StockMovementRepository {
    private db: SqlJsDatabase;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * Ambil semua pergerakan stok, diurutkan dari yang terbaru.
     */
    findAll(): StockMovement[] {
        const rows = this.db
            .prepare("SELECT * FROM stock_movements ORDER BY created_at DESC")
            .all() as StockMovementRow[];
        return rows.map(row => StockMovement.fromRow(row));
    }

    /**
     * Cari pergerakan stok berdasarkan ID.
     * @throws NotFoundError jika tidak ditemukan
     */
    findById(id: number): StockMovement {
        const row = this.db
            .prepare("SELECT * FROM stock_movements WHERE id = ?")
            .get(id) as StockMovementRow | undefined;

        if (!row) {
            throw new NotFoundError(`Pergerakan stok dengan ID ${id} tidak ditemukan`);
        }
        return StockMovement.fromRow(row);
    }

    /**
     * Cari pergerakan stok berdasarkan produk.
     */
    findByProductId(productId: number): StockMovement[] {
        const rows = this.db
            .prepare(
                "SELECT * FROM stock_movements WHERE product_id = ? ORDER BY created_at DESC"
            )
            .all(productId) as StockMovementRow[];
        return rows.map(row => StockMovement.fromRow(row));
    }

    /**
     * Cari pergerakan stok berdasarkan tipe (IN / OUT / ADJUSTMENT).
     */
    findByType(type: string): StockMovement[] {
        const rows = this.db
            .prepare(
                "SELECT * FROM stock_movements WHERE movement_type = ? ORDER BY created_at DESC"
            )
            .all(type) as StockMovementRow[];
        return rows.map(row => StockMovement.fromRow(row));
    }

    /**
     * Cari pergerakan stok dalam rentang tanggal.
     */
    findByDateRange(from: string, to: string): StockMovement[] {
        const rows = this.db
            .prepare(
                `SELECT * FROM stock_movements WHERE created_at >= ? AND created_at <= ? ORDER BY created_at DESC`
            )
            .all(from, to) as StockMovementRow[];
        return rows.map(row => StockMovement.fromRow(row));
    }

    /**
     * Catat satu pergerakan stok baru.
     * @throws ValidationError jika ADJUSTMENT tanpa alasan
     */
    create(data: CreateStockMovementData): StockMovement {
        if (data.movementType === "ADJUSTMENT" && !data.reason) {
            throw new ValidationError("Alasan wajib diisi untuk penyesuaian stok");
        }

        try {
            const result = this.db
                .prepare(
                    `INSERT INTO stock_movements (product_id, product_name, movement_type, quantity, reason, reference_id, reference_type, created_by, stock_before, stock_after)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
                )
                .run(
                    data.productId,
                    data.productName,
                    data.movementType,
                    data.quantity,
                    data.reason,
                    data.referenceId ?? null,
                    data.referenceType,
                    data.createdBy,
                    data.stockBefore,
                    data.stockAfter
                );
            return this.findById(result.lastInsertRowid as number);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan pergerakan stok", err);
        }
    }

    /**
     * Catat banyak pergerakan stok secara atomik.
     * Semua insert berhasil atau tidak sama sekali.
     */
    createBatch(movements: CreateStockMovementData[]): StockMovement[] {
        const insert = this.db.transaction((items: CreateStockMovementData[]) => {
            const ids: number[] = [];
            const stmt = this.db.prepare(
                `INSERT INTO stock_movements (product_id, product_name, movement_type, quantity, reason, reference_id, reference_type, created_by, stock_before, stock_after)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            );

            for (const m of items) {
                if (m.movementType === "ADJUSTMENT" && !m.reason) {
                    throw new ValidationError("Alasan wajib diisi untuk penyesuaian stok");
                }

                const result = stmt.run(
                    m.productId,
                    m.productName,
                    m.movementType,
                    m.quantity,
                    m.reason,
                    m.referenceId ?? null,
                    m.referenceType,
                    m.createdBy,
                    m.stockBefore,
                    m.stockAfter
                );
                ids.push(result.lastInsertRowid as number);
            }
            return ids;
        });

        try {
            const ids = insert(movements);
            return ids.map(id => this.findById(id));
        } catch (err: any) {
            if (err instanceof ValidationError) {
                throw err;
            }
            throw new DatabaseError("Gagal menyimpan batch pergerakan stok", err);
        }
    }
}