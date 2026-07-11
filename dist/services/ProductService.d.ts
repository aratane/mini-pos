import { Product } from "../models/Product.js";
import { ProductRepository } from "../repositories/ProductRepository.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";
/**
 * Service layer untuk Product.
 * Business rules divalidasi di sini, BUKAN di repository.
 *
 * Repository bertanggung jawab: "bagaimana menyimpan/mengambil data?"
 * Service bertanggung jawab: "apakah operasi ini valid secara bisnis?"
 */
export declare class ProductService {
    private productRepo;
    private categoryRepo;
    /**
     * Constructor Injection — repository diberikan dari luar.
     * Ini memudahkan testing (bisa inject mock repository).
     */
    constructor(productRepo: ProductRepository, categoryRepo: CategoryRepository);
    getAllProducts(): Product[];
    getProductById(id: number): Product;
    searchProducts(keyword: string): Product[];
    createProduct(data: {
        sku: string;
        name: string;
        categoryId: number;
        price: number;
        stock: number;
        description?: string;
    }): Product;
    updateProduct(id: number, data: {
        name?: string;
        price?: number;
        stock?: number;
        categoryId?: number;
        description?: string;
    }): Product;
    deleteProduct(id: number): void;
    getLowStockProducts(): Product[];
}
//# sourceMappingURL=ProductService.d.ts.map