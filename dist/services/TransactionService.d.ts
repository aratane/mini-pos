import { Transaction } from "../models/Transaction.js";
import { TransactionRepository } from "../repositories/TransactionRepository.js";
import { ProductRepository } from "../repositories/ProductRepository.js";
import type { PaymentStrategy } from "../interfaces/PaymentStrategy.js";
import { InventoryService } from "./InventoryService.js";
/**
 * Service untuk proses transaksi POS.
 * Mengorkestrasikan: validasi → pembayaran → simpan transaksi → update stok.
 *
 * Payment strategy diterima secara polymorphic — service tidak tahu
 * apakah ini CashPayment, QRISPayment, atau TransferPayment.
 */
export declare class TransactionService {
    private transactionRepo;
    private productRepo;
    private inventoryService;
    constructor(transactionRepo: TransactionRepository, productRepo: ProductRepository, inventoryService: InventoryService);
    /**
     * Proses checkout — inti dari flow POS.
     *
     * @param userId ID user (kasir) yang memproses transaksi
     * @param cartItems Items di keranjang: productId + quantity
     * @param paymentStrategy Strategy pembayaran (polymorphic)
     * @returns Transaction yang berhasil disimpan
     */
    checkout(userId: number, cartItems: {
        productId: number;
        quantity: number;
    }[], paymentStrategy: PaymentStrategy): Transaction;
    /**
     * Batalkan transaksi — set status FAILED dan kembalikan stok.
     * @throws NotFoundError jika transaksi tidak ditemukan
     * @throws ValidationError jika transaksi sudah FAILED
     */
    cancelTransaction(id: number): Transaction;
    /**
     * Ambil semua transaksi.
     */
    getAllTransactions(): Transaction[];
    /**
     * Ambil transaksi berdasarkan date range.
     */
    getByDateRange(startDate: string, endDate: string): Transaction[];
    /**
     * Generate receipt string untuk console display.
     */
    generateReceipt(transaction: Transaction): string;
}
//# sourceMappingURL=TransactionService.d.ts.map