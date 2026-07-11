import { Transaction } from "../models/Transaction.js";
import { DatabaseConnection } from "../database/connection.js";
import { NotFoundError, DatabaseError } from "../errors/AppError.js";
export class TransactionRepository {
    db;
    constructor() {
        this.db = DatabaseConnection.getInstance();
    }
    /**
     * Simpan transaksi baru beserta detail items.
     * Menggunakan database transaction untuk atomicity.
     */
    create(userId, items, totalAmount, paymentMethod, transactionCode, cashAmount, changeAmount) {
        const insertTransaction = this.db.prepare(`INSERT INTO transactions (transaction_code, user_id, total_amount, payment_method, payment_status, cash_amount, change_amount)
             VALUES (?, ?, ?, ?, 'SUCCESS', ?, ?)`);
        const insertDetail = this.db.prepare(`INSERT INTO transaction_details (transaction_id, product_id, product_name, product_price, quantity, subtotal)
             VALUES (?, ?, ?, ?, ?, ?)`);
        // Database transaction — semua atau tidak sama sekali
        const executeInTransaction = this.db.transaction(() => {
            const result = insertTransaction.run(transactionCode, userId, totalAmount, paymentMethod, cashAmount ?? null, changeAmount ?? null);
            const transactionId = result.lastInsertRowid;
            for (const item of items) {
                insertDetail.run(transactionId, item.productId, item.productName, item.price, item.quantity, item.subtotal);
            }
            return transactionId;
        });
        try {
            const id = executeInTransaction();
            return this.findById(id);
        }
        catch (err) {
            throw new DatabaseError("Gagal menyimpan transaksi", err);
        }
    }
    /**
     * Cari transaksi berdasarkan ID (termasuk details).
     */
    findById(id) {
        const row = this.db
            .prepare("SELECT * FROM transactions WHERE id = ?")
            .get(id);
        if (!row)
            throw new NotFoundError(`Transaksi #${id} tidak ditemukan`);
        const details = this.db
            .prepare("SELECT * FROM transaction_details WHERE transaction_id = ?")
            .all(id);
        const items = details.map(d => ({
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
            paymentMethod: row.payment_method,
            status: row.payment_status,
            transactionDate: new Date(row.transaction_date),
        });
    }
    /**
     * Ambil semua transaksi.
     */
    findAll() {
        const rows = this.db
            .prepare("SELECT id FROM transactions ORDER BY transaction_date DESC")
            .all();
        return rows.map(row => this.findById(row.id));
    }
    /**
     * Update status transaksi.
     */
    updateStatus(id, status) {
        this.findById(id); // Pastikan ada
        this.db
            .prepare("UPDATE transactions SET payment_status = ? WHERE id = ?")
            .run(status, id);
    }
    /**
     * Ambil transaksi berdasarkan date range.
     */
    findByDateRange(startDate, endDate) {
        const rows = this.db
            .prepare(`SELECT id FROM transactions
                 WHERE transaction_date >= ? AND transaction_date <= ?
                 ORDER BY transaction_date DESC`)
            .all(startDate, `${endDate} 23:59:59`);
        return rows.map(row => this.findById(row.id));
    }
}
//# sourceMappingURL=TransactionRepository.js.map