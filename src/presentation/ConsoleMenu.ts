import * as readline from "readline";
import type { ProductService } from "../services/ProductService.js";
import type { AuthService } from "../services/AuthService.js";
import type { TransactionService } from "../services/TransactionService.js";
import { PaymentFactory } from "../strategies/PaymentFactory.js";
import { SalesReport } from "../reports/SalesReport.js";

function waitForEnter(rl: readline.Interface): Promise<void> {
    return new Promise(resolve => {
        rl.question("\nTekan ENTER untuk melanjutkan...", () => resolve());
    });
}

export async function runConsoleMenu(
    productService: ProductService,
    authService: AuthService,
    transactionService: TransactionService
): Promise<void> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    const ask = (q: string): Promise<string> =>
        new Promise(resolve => rl.question(q, resolve));

    // Login dulu
    console.log("\n=== MINI POS ===\n");
    let loggedIn = false;
    while (!loggedIn) {
        const username = await ask("Username: ");
        const password = await ask("Password: ");
        try {
            authService.login(username, password);
            loggedIn = true;
            console.log(`\nSelamat datang, ${authService.getCurrentUser()!.fullName}!\n`);
        } catch (err) {
            console.log(`Login gagal: ${(err as Error).message}\n`);
        }
    }

    let running = true;
    while (running) {
        console.log("\n=== MENU UTAMA ===");
        console.log("1. Lihat Semua Produk");
        console.log("2. Cari Produk");
        console.log("3. Buat Transaksi Baru");
        console.log("4. Lihat Riwayat Transaksi");
        console.log("5. Laporan Penjualan");
        console.log("6. Logout\n");

        const pilihan = (await ask("Pilihan: ")).trim();

        switch (pilihan) {
            case "1": {
                const products = productService.getAllProducts();
                console.log(`\n--- Semua Produk (${products.length}) ---\n`);
                for (const p of products) {
                    const stockWarn = p.isLowStock ? " ⚠ STOK RENDAH" : "";
                    console.log(`  ${p.sku} | ${p.name.padEnd(20)} | Rp ${p.price.toLocaleString("id-ID")} | Stok: ${p.stock}${stockWarn}`);
                }
                await waitForEnter(rl);
                break;
            }

            case "2": {
                const keyword = await ask("Cari produk: ");
                const results = productService.searchProducts(keyword);
                console.log(`\n--- Hasil Pencarian: "${keyword}" (${results.length}) ---\n`);
                for (const p of results) {
                    console.log(`  ${p.sku} | ${p.name.padEnd(20)} | Rp ${p.price.toLocaleString("id-ID")} | Stok: ${p.stock}`);
                }
                await waitForEnter(rl);
                break;
            }

            case "3": {
                try {
                    const cart: { productId: number; quantity: number }[] = [];
                    console.log("\n--- Buat Transaksi Baru ---\n");
                    console.log("Masukkan produk (ketik 'selesai' untuk lanjut ke pembayaran):\n");

                    while (true) {
                        const input = await ask("  Product ID (atau 'selesai'): ");
                        if (input.toLowerCase() === "selesai") break;
                        const productId = parseInt(input);
                        if (isNaN(productId)) {
                            console.log("  ID produk tidak valid.");
                            continue;
                        }
                        try {
                            const product = productService.getProductById(productId);
                            console.log(`    ${product.name} — Rp ${product.price.toLocaleString("id-ID")} (stok: ${product.stock})`);
                        } catch {
                            console.log("  Produk tidak ditemukan.");
                            continue;
                        }
                        const qtyStr = await ask("  Quantity: ");
                        const qty = parseInt(qtyStr);
                        if (isNaN(qty) || qty <= 0) {
                            console.log("  Quantity tidak valid.");
                            continue;
                        }
                        cart.push({ productId, quantity: qty });
                        console.log("  Produk ditambahkan.\n");
                    }

                    if (cart.length === 0) {
                        console.log("  Tidak ada produk, transaksi dibatalkan.");
                        await waitForEnter(rl);
                        break;
                    }

                    console.log("\nMetode Pembayaran:");
                    console.log("1. CASH");
                    console.log("2. QRIS");
                    console.log("3. TRANSFER");
                    const metode = (await ask("Pilihan (1-3): ")).trim();

                    let strategy;
                    switch (metode) {
                        case "1": {
                            const cashStr = await ask("Jumlah uang diterima: Rp ");
                            const cashReceived = parseInt(cashStr);
                            if (isNaN(cashReceived) || cashReceived <= 0) {
                                console.log("  Jumlah tidak valid.");
                                await waitForEnter(rl);
                                break;
                            }
                            strategy = PaymentFactory.create("CASH", { cashReceived });
                            break;
                        }
                        case "2":
                            strategy = PaymentFactory.create("QRIS");
                            break;
                        case "3": {
                            const bank = await ask("Bank (BCA/BNI/BRI/MANDIRI): ");
                            strategy = PaymentFactory.create("TRANSFER", { bankName: bank.toUpperCase() });
                            break;
                        }
                        default:
                            console.log("  Metode tidak valid.");
                            await waitForEnter(rl);
                            break;
                    }

                    if (!strategy) break;

                    const user = authService.getCurrentUser()!;
                    const trx = transactionService.checkout(user.id, cart, strategy);
                    console.log("\n" + transactionService.generateReceipt(trx));
                } catch (err) {
                    console.log(`\n  Error: ${(err as Error).message}`);
                }
                await waitForEnter(rl);
                break;
            }

            case "4": {
                const transactions = transactionService.getAllTransactions();
                console.log(`\n--- Riwayat Transaksi (${transactions.length}) ---\n`);
                for (const t of transactions) {
                    const icon = t.status === "SUCCESS" ? "✓" : t.status === "FAILED" ? "✗" : "⏳";
                    console.log(`  ${icon} ${t.code} | ${t.paymentMethod.padEnd(8)} | Rp ${t.totalAmount.toLocaleString("id-ID")} | ${t.transactionDate.toLocaleDateString("id-ID")} | ${t.status}`);
                }
                await waitForEnter(rl);
                break;
            }

            case "5": {
                const transactions = transactionService.getAllTransactions();
                const report = new SalesReport(transactions);
                console.log("\n--- Laporan Penjualan ---\n");
                console.log(`  Total Revenue : Rp ${report.totalRevenue().toLocaleString("id-ID")}`);
                console.log(`  Total Transaksi: ${report.successfulTransactionCount()}`);
                console.log(`\n  Revenue per Metode Pembayaran:`);
                const byPayment = report.revenueByPaymentMethod();
                byPayment.forEach((value, key) => {
                    console.log(`    ${key.padEnd(10)}: Rp ${value.toLocaleString("id-ID")}`);
                });

                const topProducts = report.topSellingProducts(5);
                if (topProducts.length > 0) {
                    console.log(`\n  Produk Terlaris:`);
                    topProducts.forEach((p, i) => {
                        console.log(`    ${i + 1}. ${p.productName.padEnd(20)} ${p.qtySold} pcs — Rp ${p.revenue.toLocaleString("id-ID")}`);
                    });
                }
                await waitForEnter(rl);
                break;
            }

            case "6": {
                console.log("\n  Terima kasih telah menggunakan Mini POS!\n");
                authService.logout();
                running = false;
                break;
            }

            default:
                console.log("  Pilihan tidak valid. Silakan pilih 1-6.");
                await waitForEnter(rl);
        }
    }

    rl.close();
}
