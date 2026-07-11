import { Transaction, type TransactionDetail } from "../models/Transaction.js";
export declare class TransactionRepository {
    private db;
    constructor();
    /**
     * Simpan transaksi baru beserta detail items.
     * Menggunakan database transaction untuk atomicity.
     */
    create(userId: number, items: TransactionDetail[], totalAmount: number, paymentMethod: string, transactionCode: string, cashAmount?: number, changeAmount?: number): Transaction;
    /**
     * Cari transaksi berdasarkan ID (termasuk details).
     */
    findById(id: number): Transaction;
    /**
     * Ambil semua transaksi.
     */
    findAll(): Transaction[];
    /**
     * Update status transaksi.
     */
    updateStatus(id: number, status: string): void;
    /**
     * Ambil transaksi berdasarkan date range.
     */
    findByDateRange(startDate: string, endDate: string): Transaction[];
}
//# sourceMappingURL=TransactionRepository.d.ts.map