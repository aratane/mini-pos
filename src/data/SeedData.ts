import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { Transaction } from "../models/Transaction.js";

export function seedCategories(): Category[] {
    return [
        new Category(1, "Makanan", "Makanan siap saji"),
        new Category(2, "Minuman", "Minuman dingin dan panas"),
        new Category(3, "Snack", "Makanan ringan"),
        new Category(4, "Alat Tulis", "Peralatan tulis menulis"),
        new Category(5, "Kebutuhan RT", "Kebutuhan rumah tangga"),
    ];
}

export function seedProducts(): Product[] {
    return [
        new Product(1, "FD081", "Nasi Goreng", 15000, 58, 1),
        new Product(2, "FD082", "Mie Goreng", 12000, 40, 1),
        new Product(3, "FD083", "Nasi Uduk", 10000, 38, 1),
        new Product(4, "BV001", "Teh Botol", 5000, 100, 2),
        new Product(5, "BV082", "Kopi Susu", 8000, 80, 2),
        new Product(6, "BV083", "Es Jeruk", 7000, 68, 2),
        new Product(7, "SN081", "Chitato", 10000, 3, 3),
        new Product(8, "SN082", "Tango", 8000, 25, 3),
        new Product(9, "ST001", "Pulpen", 3000, 200, 4),
        new Product(10, "ST882", "Buku Tulis", 5000, 158, 4),
        new Product(11, "HH801", "Sabun Cuci", 12000, 2, 5),
        new Product(12, "HH802", "Tisu", 6000, 4, 5),
    ];
}

export function seedTransactions(): Transaction[] {
    const createDate = (day: number, hour: number): Date => {
        return new Date(2026, 1, day, hour);
    };

    const t1 = new Transaction(1, "CASH");
    t1.addItem(1, "Nasi Goreng", 15000, 2);
    t1.addItem(4, "Teh Botol", 5000, 2);
    t1.calculateTotal();
    t1.complete();
    (t1 as any)._transactionDate = createDate(1, 10);

    const t2 = new Transaction(1, "QRIS");
    t2.addItem(5, "Kopi Susu", 8000, 1);
    t2.calculateTotal();
    t2.complete();
    (t2 as any)._transactionDate = createDate(1, 11);

    const t3 = new Transaction(1, "CASH");
    t3.addItem(2, "Mie Goreng", 12000, 3);
    t3.addItem(6, "Es Jeruk", 7000, 3);
    t3.calculateTotal();
    t3.complete();
    (t3 as any)._transactionDate = createDate(1, 14);

    const t4 = new Transaction(1, "TRANSFER");
    t4.addItem(1, "Nasi Goreng", 15000, 1);
    t4.addItem(7, "Chitato", 10000, 2);
    t4.calculateTotal();
    t4.complete();
    (t4 as any)._transactionDate = createDate(2, 9);

    const t5 = new Transaction(1, "CASH");
    t5.addItem(3, "Nasi Uduk", 10000, 2);
    t5.calculateTotal();
    t5.complete();
    (t5 as any)._transactionDate = createDate(2, 12);

    const t6 = new Transaction(1, "QRIS");
    t6.addItem(9, "Pulpen", 3000, 5);
    t6.addItem(10, "Buku Tulis", 5000, 3);
    t6.calculateTotal();
    t6.complete();
    (t6 as any)._transactionDate = createDate(2, 15);

    const t7 = new Transaction(1, "CASH");
    t7.addItem(1, "Nasi Goreng", 15000, 3);
    t7.addItem(5, "Kopi Susu", 8000, 3);
    t7.calculateTotal();
    t7.complete();
    (t7 as any)._transactionDate = createDate(3, 8);

    const t8 = new Transaction(1, "QRIS");
    t8.addItem(8, "Tango", 8000, 2);
    t8.calculateTotal();
    t8.complete();
    (t8 as any)._transactionDate = createDate(3, 10);

    const t9 = new Transaction(1, "TRANSFER");
    t9.addItem(11, "Sabun Cuci", 12000, 1);
    t9.addItem(12, "Tisu", 6000, 2);
    t9.calculateTotal();
    t9.complete();
    (t9 as any)._transactionDate = createDate(3, 13);

    const t10 = new Transaction(1, "CASH");
    t10.addItem(4, "Teh Botol", 5000, 5);
    t10.calculateTotal();
    t10.fail();
    (t10 as any)._transactionDate = createDate(3, 15);

    const t11 = new Transaction(1, "CASH");
    t11.addItem(2, "Mie Goreng", 12000, 2);
    t11.addItem(4, "Teh Botol", 5000, 2);
    t11.calculateTotal();
    t11.complete();
    (t11 as any)._transactionDate = createDate(5, 9);

    const t12 = new Transaction(1, "QRIS");
    t12.addItem(1, "Nasi Goreng", 15000, 1);
    t12.addItem(6, "Es Jeruk", 7000, 1);
    t12.addItem(7, "Chitato", 10000, 1);
    t12.calculateTotal();
    t12.complete();
    (t12 as any)._transactionDate = createDate(5, 11);

    const t13 = new Transaction(1, "TRANSFER");
    t13.addItem(5, "Kopi Susu", 8000, 4);
    t13.calculateTotal();
    t13.complete();
    (t13 as any)._transactionDate = createDate(5, 14);

    const t14 = new Transaction(1, "CASH");
    t14.addItem(3, "Nasi Uduk", 10000, 3);
    t14.addItem(4, "Teh Botol", 5000, 3);
    t14.calculateTotal();
    t14.complete();
    (t14 as any)._transactionDate = createDate(7, 10);

    const t15 = new Transaction(1, "QRIS");
    t15.addItem(1, "Nasi Goreng", 15000, 2);
    t15.addItem(8, "Tango", 8000, 3);
    t15.addItem(5, "Kopi Susu", 8000, 2);
    t15.calculateTotal();
    t15.complete();
    (t15 as any)._transactionDate = createDate(7, 13);

    const t16 = new Transaction(1, "CASH");
    t16.addItem(2, "Mie Goreng", 12000, 1);
    t16.calculateTotal();
    t16.complete();
    (t16 as any)._transactionDate = createDate(10, 8);

    const t17 = new Transaction(1, "QRIS");
    t17.addItem(9, "Pulpen", 3000, 10);
    t17.calculateTotal();
    t17.complete();
    (t17 as any)._transactionDate = createDate(10, 11);

    const t18 = new Transaction(1, "TRANSFER");
    t18.addItem(1, "Nasi Goreng", 15000, 2);
    t18.addItem(11, "Sabun Cuci", 12000, 2);
    t18.calculateTotal();
    t18.complete();
    (t18 as any)._transactionDate = createDate(10, 14);

    const t19 = new Transaction(1, "CASH");
    t19.addItem(6, "Es Jeruk", 7000, 5);
    t19.addItem(7, "Chitato", 10000, 3);
    t19.calculateTotal();
    t19.complete();
    (t19 as any)._transactionDate = createDate(12, 10);

    const t20 = new Transaction(1, "QRIS");
    t20.addItem(10, "Buku Tulis", 5000, 5);
    t20.addItem(12, "Tisu", 6000, 3);
    t20.calculateTotal();
    t20.complete();
    (t20 as any)._transactionDate = createDate(12, 14);

    return [t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13, t14, t15, t16, t17, t18, t19, t20];
}