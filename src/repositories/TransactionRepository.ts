import { Transaction, type TransactionDetail } from "../models/Transaction.js";
import { DatabaseConnection, type SqlJsDatabase } from "../database/connection.js";
import { NotFoundError, DatabaseError } from "../errors/AppError.js";

interface TransactionRow {
    id: number;
    transaction_code: string;
    user_id: number;
    total_amount: number;
    payment_method: string;
    payment_status: string;
    cash_amount: number | null;
    change_amount: number | null;
    transaction_date: string;
}

interface DetailRow {
    id: number;
    transaction_id: number;
    product_id: number;
    product_name: string;
    product_price: number;
    quantity: number;
    subtotal: number;
}

export class TransactionRepository {
    private db: SqlJsDatabase;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * Simpan transaksi baru beserta detail items.
     * Menggunakan database transaction untuk atomicity.
     */
    create(
        userId: number,
        items: TransactionDetail[],
        totalAmount: number,
        paymentMethod: string,
        transactionCode: string,
        cashAmount?: number,
        changeAmount?: number
    ): Transaction {
        const insertTransaction = this.db.prepare(
            `INSERT INTO transactions (transaction_code, user_id, total_amount, payment_method, payment_status, cash_amount, change_amount)
             VALUES (?, ?, ?, ?, 'SUCCESS', ?, ?)`
        );

        const insertDetail = this.db.prepare(
            `INSERT INTO transaction_details (transaction_id, product_id, product_name, product_price, quantity, subtotal)
             VALUES (?, ?, ?, ?, ?, ?)`
        );

        // Database transaction — semua atau tidak sama sekali
        const executeInTransaction = this.db.transaction(() => {
            const result = insertTransaction.run(
                transactionCode,
                userId,
                totalAmount,
                paymentMethod,
                cashAmount ?? null,
                changeAmount ?? null
            );
            const transactionId = result.lastInsertRowid as number;

            for (const item of items) {
                insertDetail.run(
                    transactionId,
                    item.productId,
                    item.productName,
                    item.price,
                    item.quantity,
                    item.subtotal
                );
            }
            return transactionId;
        });

        try {
            const id = executeInTransaction();
            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError("Gagal menyimpan transaksi", err);
        }
    }

    /**
     * Cari transaksi berdasarkan ID (termasuk details).
     */
    findById(id: number): Transaction {
        const row = this.db
            .prepare("SELECT * FROM transactions WHERE id = ?")
            .get(id) as TransactionRow | undefined;

        if (!row) throw new NotFoundError(`Transaksi #${id} tidak ditemukan`);

        const details = this.db
            .prepare("SELECT * FROM transaction_details WHERE transaction_id = ?")
            .all(id) as DetailRow[];

        const items: TransactionDetail[] = details.map(d => ({
            productId: d.product_id,
            productName: d.product_name,
            price: d.product_price,
            quantity: d.quantity,
            subtotal: d.subtotal,
        }));

        return Transaction.fromRow({
            id: row.id,
            code: row.transaction_code,
            userId: row.user_id,
            items,
            totalAmount: row.total_amount,
            paymentMethod: row.payment_method as any,
            status: row.payment_status as any,
            transactionDate: new Date(row.transaction_date),
        });
    }

    /**
     * Ambil semua transaksi.
     */
    findAll(): Transaction[] {
        const rows = this.db
            .prepare("SELECT id FROM transactions ORDER BY transaction_date DESC")
            .all() as { id: number }[];
        return rows.map(row => this.findById(row.id));
    }

    /**
     * Update status transaksi.
     */
    updateStatus(id: number, status: string): void {
        this.findById(id); // Pastikan ada
        this.db
            .prepare("UPDATE transactions SET payment_status = ? WHERE id = ?")
            .run(status, id);
    }

    /**
     * Ambil transaksi berdasarkan date range.
     */
    findByDateRange(startDate: string, endDate: string): Transaction[] {
        const rows = this.db
            .prepare(
                `SELECT id FROM transactions
                 WHERE transaction_date >= ? AND transaction_date <= ?
                 ORDER BY transaction_date DESC`
            )
            .all(startDate, `${endDate} 23:59:59`) as { id: number }[];
        return rows.map(row => this.findById(row.id));
    }
}
