import { DatabaseConnection, sqlJsInit } from "./database/connection.js";
import { ProductRepository } from "./repositories/ProductRepository.js";
import { CategoryRepository } from "./repositories/CategoryRepository.js";
import { TransactionRepository } from "./repositories/TransactionRepository.js";
import { ProductService } from "./services/ProductService.js";
import { AuthService } from "./services/AuthService.js";
import { TransactionService } from "./services/TransactionService.js";
import { InventoryService } from "./services/InventoryService.js";
import { StockMovementRepository } from "./repositories/StockMovementRepository.js";
import { PurchaseOrderRepository } from "./repositories/PurchaseOrderRepository.js";
import { LowStockAlertObserver } from "./observers/LowStockAlertObserver.js";
import { AutoPurchaseObserver } from "./observers/AutoPurchaseObserver.js";
import { runConsoleMenu } from "./presentation/ConsoleMenu.js";
// ======================== INITIALIZE ========================
console.log("\n========== MINI POS ==========\n");
await sqlJsInit;
DatabaseConnection.initialize();
// Repositories
const productRepo = new ProductRepository();
const categoryRepo = new CategoryRepository();
const transactionRepo = new TransactionRepository();
// Services (Dependency Injection)
const productService = new ProductService(productRepo, categoryRepo);
const authService = new AuthService();
// Inventory service with observers
const stockMovementRepo = new StockMovementRepository();
const poRepo = new PurchaseOrderRepository();
const inventoryService = new InventoryService(productRepo, stockMovementRepo, poRepo);
inventoryService.subscribe(new LowStockAlertObserver(5));
inventoryService.subscribe(new AutoPurchaseObserver(poRepo, 1));
const transactionService = new TransactionService(transactionRepo, productRepo, inventoryService);
// ======================== RUN CONSOLE MENU ========================
await runConsoleMenu(productService, authService, transactionService);
// ======================== CLEANUP ========================
DatabaseConnection.close();
console.log("\n========== SAMPAI JUMPA ==========\n");
//# sourceMappingURL=main.js.map