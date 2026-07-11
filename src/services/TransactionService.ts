import { Transaction, type TransactionDetail } from "../models/Transaction.js";
import { TransactionRepository } from "../repositories/TransactionRepository.js";
import { ProductRepository } from "../repositories/ProductRepository.js";
import type { PaymentStrategy } from "../interfaces/PaymentStrategy.js";
import { ValidationError } from "../errors/AppError.js";
import { InventoryService } from "./InventoryService.js";

/**
 * Service untuk proses transaksi POS.
 * Mengorkestrasikan: validasi → pembayaran → simpan transaksi → update stok.
 *
 * Payment strategy diterima secara polymorphic — service tidak tahu
 * apakah ini CashPayment, QRISPayment, atau TransferPayment.
 */
export class TransactionService {
    constructor(
        private transactionRepo: TransactionRepository,
        private productRepo: ProductRepository,
        private inventoryService: InventoryService
    ) {}

    /**
     * Proses checkout — inti dari flow POS.
     *
     * @param userId ID user (kasir) yang memproses transaksi
     * @param cartItems Items di keranjang: productId + quantity
     * @param paymentStrategy Strategy pembayaran (polymorphic)
     * @returns Transaction yang berhasil disimpan
     */
    checkout(
        userId: number,
        cartItems: { productId: number; quantity: number }[],
        paymentStrategy: PaymentStrategy
    ): Transaction {
        // Step 1: Validasi cart tidak kosong
        if (cartItems.length === 0) {
            throw new ValidationError("Cart kosong — tambahkan item sebelum checkout");
        }

        // Step 2: Resolve products & validate stock
        const details: TransactionDetail[] = cartItems.map(item => {
            if (item.quantity <= 0) {
                throw new ValidationError("Quantity harus lebih dari 0");
            }

            const product = this.productRepo.findById(item.productId);

            if (product.stock < item.quantity) {
                throw new ValidationError(
                    `Stok ${product.name} tidak cukup (sisa: ${product.stock}, diminta: ${item.quantity})`
                );
            }

            return {
                productId: product.id,
                productName: product.name,
                price: product.price,
                quantity: item.quantity,
                subtotal: product.price * item.quantity,
            };
        });

        // Step 3: Calculate total
        const totalAmount = details.reduce((sum, d) => sum + d.subtotal, 0);

        // Step 4: Process payment (polymorphic!)
        const paymentResult = paymentStrategy.processPayment(totalAmount);
        if (!paymentResult.success) {
            throw new ValidationError(`Pembayaran gagal: ${paymentResult.message}`);
        }

        // Step 5: Save transaction to database
        const cashAmount =
            paymentStrategy.methodName === "CASH"
                ? totalAmount + (paymentResult.changeAmount ?? 0)
                : undefined;

        const transaction = this.transactionRepo.create(
            userId,
            details,
            totalAmount,
            paymentStrategy.methodName,
            paymentResult.transactionCode,
            cashAmount,
            paymentResult.changeAmount
        );

        // Step 6: Update stock for each item via inventory service
        for (const detail of details) {
            this.inventoryService.recordMovement({
                productId: detail.productId,
                productName: detail.productName,
                movementType: "OUT",
                quantity: detail.quantity,
                reason: `Penjualan transaksi ${transaction.code}`,
                referenceId: transaction.id,
                referenceType: "SALE",
                createdBy: userId,
            });
        }

        return transaction;
    }

    /**
     * Batalkan transaksi — set status FAILED dan kembalikan stok.
     * @throws NotFoundError jika transaksi tidak ditemukan
     * @throws ValidationError jika transaksi sudah FAILED
     */
    cancelTransaction(id: number): Transaction {
        const transaction = this.transactionRepo.findById(id);

        if (transaction.status === "FAILED") {
            throw new ValidationError(`Transaksi #${id} sudah dalam status FAILED`);
        }

        for (const item of transaction.items) {
            this.inventoryService.recordMovement({
                productId: item.productId,
                productName: item.productName,
                movementType: "IN",
                quantity: item.quantity,
                reason: `Pembatalan transaksi ${transaction.code}`,
                referenceId: transaction.id,
                referenceType: "ADJUSTMENT",
                createdBy: 1, // admin user ID untuk pembatalan
            });
        }

        this.transactionRepo.updateStatus(id, "FAILED");

        return this.transactionRepo.findById(id);
    }

    /**
     * Ambil semua transaksi.
     */
    getAllTransactions(): Transaction[] {
        return this.transactionRepo.findAll();
    }

    /**
     * Ambil transaksi berdasarkan date range.
     */
    getByDateRange(startDate: string, endDate: string): Transaction[] {
        return this.transactionRepo.findByDateRange(startDate, endDate);
    }

    /**
     * Generate receipt string untuk console display.
     */
    generateReceipt(transaction: Transaction): string {
        const lines: string[] = [
            "=".repeat(40),
            "      MINI POS SYSTEM",
            "      Struk Pembayaran",
            "=".repeat(40),
            "",
            `Kode    : ${transaction.code}`,
            `Tanggal : ${transaction.transactionDate.toLocaleString("id-ID")}`,
            `Payment : ${transaction.paymentMethod}`,
            "",
            "-".repeat(40),
        ];

        for (const item of transaction.items) {
            lines.push(`  ${item.productName}`);
            lines.push(`  ${item.quantity} x Rp ${item.price.toLocaleString("id-ID")} = Rp ${item.subtotal.toLocaleString("id-ID")}`);
        }

        lines.push("-".repeat(40));
        lines.push(`  TOTAL: Rp ${transaction.totalAmount.toLocaleString("id-ID")}`);
        lines.push("");
        lines.push("  Terima kasih!");
        lines.push("=".repeat(40));

        return lines.join("\n");
    }
}
