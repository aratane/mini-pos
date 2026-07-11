import { Product } from "../models/Product.js";
import { ProductRepository } from "../repositories/ProductRepository.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";
import { ValidationError } from "../errors/AppError.js";
/**
 * Service layer untuk Product.
 * Business rules divalidasi di sini, BUKAN di repository.
 *
 * Repository bertanggung jawab: "bagaimana menyimpan/mengambil data?"
 * Service bertanggung jawab: "apakah operasi ini valid secara bisnis?"
 */
export class ProductService {
    productRepo;
    categoryRepo;
    /**
     * Constructor Injection — repository diberikan dari luar.
     * Ini memudahkan testing (bisa inject mock repository).
     */
    constructor(productRepo, categoryRepo) {
        this.productRepo = productRepo;
        this.categoryRepo = categoryRepo;
    }
    getAllProducts() {
        return this.productRepo.findAll();
    }
    getProductById(id) {
        return this.productRepo.findById(id);
    }
    searchProducts(keyword) {
        if (!keyword || keyword.trim().length === 0) {
            return this.productRepo.findAll();
        }
        return this.productRepo.search(keyword.trim());
    }
    createProduct(data) {
        // Business validation #1: Cek kategori valid
        this.categoryRepo.findById(data.categoryId);
        // Business validation #2: Cek SKU belum dipakai
        const existing = this.productRepo.findBySku(data.sku);
        if (existing) {
            throw new ValidationError(`SKU "${data.sku}" sudah digunakan oleh produk "${existing.name}"`);
        }
        // Business validation #3: Validasi data
        if (data.price <= 0)
            throw new ValidationError("Harga harus lebih dari 0");
        if (data.stock < 0)
            throw new ValidationError("Stok tidak boleh negatif");
        if (!data.name || data.name.trim().length === 0) {
            throw new ValidationError("Nama produk tidak boleh kosong");
        }
        return this.productRepo.create(data);
    }
    updateProduct(id, data) {
        if (data.price !== undefined && data.price <= 0) {
            throw new ValidationError("Harga harus lebih dari 0");
        }
        return this.productRepo.update(id, data);
    }
    deleteProduct(id) {
        this.productRepo.delete(id);
    }
    getLowStockProducts() {
        return this.productRepo.findLowStock();
    }
}
//# sourceMappingURL=ProductService.js.map