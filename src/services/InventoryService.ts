import type { StockObserver } from "../interfaces/StockObserver.js";
import type { Product } from "../models/Product.js";
import { StockMovement } from "../models/StockMovement.js";
import { ProductRepository } from "../repositories/ProductRepository.js";
import { StockMovementRepository } from "../repositories/StockMovementRepository.js";
import { PurchaseOrderRepository } from "../repositories/PurchaseOrderRepository.js";
import { ValidationError } from "../errors/AppError.js";

/**
 * InventoryService — Subject dalam Observer pattern.
 * Mengelola stok produk dan memberitahu observer setiap kali terjadi perubahan stok.
 */
export class InventoryService {
    private observers: StockObserver[] = [];

    constructor(
        private productRepo: ProductRepository,
        private stockMovementRepo: StockMovementRepository,
        private poRepo: PurchaseOrderRepository
    ) {}

    /**
     * Daftarkan observer untuk menerima notifikasi perubahan stok.
     */
    subscribe(observer: StockObserver): void {
        this.observers.push(observer);
    }

    /**
     * Hapus observer dari daftar notifikasi.
     */
    unsubscribe(observer: StockObserver): void {
        this.observers = this.observers.filter(o => o !== observer);
    }

    /**
     * Kirim notifikasi ke semua observer terdaftar.
     */
    private notifyObservers(
        product: Product,
        oldStock: number,
        newStock: number,
        movementType: "IN" | "OUT" | "ADJUSTMENT"
    ): void {
        for (const observer of this.observers) {
            observer.notify(product, oldStock, newStock, movementType);
        }
    }

    /**
     * Catat pergerakan stok, update stok produk, lalu notifikasi observer.
     *
     * @param data - Detail pergerakan stok
     * @returns StockMovement yang baru dibuat
     * @throws ValidationError jika stok akan menjadi negatif
     */
    recordMovement(data: {
        productId: number;
        productName: string;
        movementType: "IN" | "OUT" | "ADJUSTMENT";
        quantity: number;
        reason: string;
        referenceId?: number;
        referenceType: "PURCHASE" | "SALE" | "ADJUSTMENT";
        createdBy: number;
    }): StockMovement {
        const product = this.productRepo.findById(data.productId);
        const oldStock = product.stock;
        const newStock =
            data.movementType === "OUT"
                ? oldStock - data.quantity
                : oldStock + data.quantity;

        if (newStock < 0) {
            throw new ValidationError("Stok tidak boleh negatif");
        }

        // Update stok produk di database
        this.productRepo.updateStock(
            data.productId,
            data.movementType === "OUT" ? -data.quantity : data.quantity
        );

        // Buat record pergerakan stok
        const movement = this.stockMovementRepo.create({
            productId: data.productId,
            productName: data.productName,
            movementType: data.movementType,
            quantity: data.quantity,
            reason: data.reason,
            referenceType: data.referenceType,
            createdBy: data.createdBy,
            stockBefore: oldStock,
            stockAfter: newStock,
            ...(data.referenceId !== undefined ? { referenceId: data.referenceId } : {}),
        });

        // Notifikasi observer
        this.notifyObservers(product, oldStock, newStock, data.movementType);

        return movement;
    }

    /**
     * Penyesuaian stok manual ( bisa positif untuk menambah, negatif untuk mengurangi ).
     *
     * @param productId - ID produk
     * @param quantity - Jumlah penyesuaian (positif = tambah, negatif = kurangi)
     * @param reason - Alasan penyesuaian (wajib)
     * @param userId - ID user yang melakukan penyesuaian
     * @returns StockMovement yang baru dibuat
     * @throws ValidationError jika alasan kosong atau stok akan negatif
     */
    adjustStock(
        productId: number,
        quantity: number,
        reason: string,
        userId: number
    ): StockMovement {
        if (!reason) {
            throw new ValidationError("Alasan wajib diisi untuk penyesuaian stok");
        }

        const product = this.productRepo.findById(productId);
        const absQty = Math.abs(quantity);
        const movementType: "IN" | "OUT" | "ADJUSTMENT" =
            quantity >= 0 ? "ADJUSTMENT" : "OUT";

        return this.recordMovement({
            productId,
            productName: product.name,
            movementType,
            quantity: absQty,
            reason,
            referenceType: "ADJUSTMENT",
            createdBy: userId,
        });
    }
}
