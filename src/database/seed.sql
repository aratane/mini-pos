-- Praktikum 06: Database — SQLite + Repository Pattern
-- Seed SQL — Data awal

-- Seed Users (password di-hash dengan SHA-256)
INSERT INTO users (username, password, full_name, role) VALUES
    ('admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'Administrator', 'ADMIN'),
    ('kasir01', 'f02b7c1e519e4fa436147f7e1399974f9510aa9c8e0cb8be29151eb540f9d214', 'Siti Rahayu', 'CASHIER'),
    ('kasir02', 'f02b7c1e519e4fa436147f7e1399974f9510aa9c8e0cb8be29151eb540f9d214', 'Budi Santoso', 'CASHIER');

-- Seed Categories
INSERT INTO categories (name, description) VALUES
    ('Makanan', 'Makanan siap saji'),
    ('Minuman', 'Minuman dingin dan panas'),
    ('Snack', 'Makanan ringan'),
    ('Alat Tulis', 'Peralatan tulis menulis'),
    ('Kebutuhan RT', 'Kebutuhan rumah tangga');

-- Seed Products
INSERT INTO products (sku, name, category_id, price, stock, description) VALUES
    ('FD001', 'Nasi Goreng', 1, 15000, 50, 'Nasi goreng spesial'),
    ('FD002', 'Mie Goreng', 1, 12000, 40, 'Mie goreng spesial'),
    ('FD003', 'Nasi Uduk', 1, 10000, 30, 'Nasi uduk komplit'),
    ('BV001', 'Teh Botol', 2, 5000, 100, 'Teh botol sosro'),
    ('BV002', 'Kopi Susu', 2, 8000, 80, 'Kopi susu gula aren'),
    ('BV003', 'Es Jeruk', 2, 7000, 60, 'Es jeruk segar'),
    ('SN001', 'Chitato', 3, 10000, 3, 'Chitato rasa sapi panggang'),
    ('SN002', 'Tango', 3, 8000, 25, 'Tango wafer coklat'),
    ('ST001', 'Pulpen', 4, 3000, 200, 'Pulpen standard'),
    ('ST002', 'Buku Tulis', 4, 5000, 150, 'Buku tulis 50 lembar'),
    ('HH001', 'Sabun Cuci', 5, 12000, 2, 'Sabun cuci piring'),
    ('HH002', 'Tisu', 5, 6000, 4, 'Tisu wajah 200 lembar');

-- Seed Suppliers
INSERT INTO suppliers (name, contact, email, address, is_active) VALUES
    ('PT Sumber Makmur', '021-5550011', 'sumber@makmur.com', 'Jl. Industri Raya No. 10', 1),
    ('CV Berkah Jaya', '021-5550022', 'berkah@jaya.com', 'Jl. Niaga No. 25', 1),
    ('UD Tiga Putra', '021-5550033', 'tiga@putra.com', 'Jl. Merdeka No. 88', 1);

-- Seed Purchase Orders
INSERT INTO purchase_orders (po_code, supplier_id, status, total_amount, notes, created_by, received_by, ordered_at, received_at) VALUES
    ('PO-20260709-001', 1, 'DRAFT', 550000, 'Pesanan bulan Juli', 1, NULL, NULL, NULL),
    ('PO-20260709-002', 2, 'RECEIVED', 600000, 'Pesanan bulan Juli - sudah diterima', 1, 1, '2026-07-08 10:00:00', '2026-07-09 08:30:00');

-- Seed PO Items
INSERT INTO po_items (po_id, product_id, product_name, quantity, unit_price, subtotal) VALUES
    (1, 1, 'Nasi Goreng', 20, 15000, 300000),
    (1, 4, 'Teh Botol', 50, 5000, 250000),
    (2, 7, 'Chitato', 30, 10000, 300000),
    (2, 11, 'Sabun Cuci', 25, 12000, 300000);

-- Seed Stock Movements (for RECEIVED PO #2)
INSERT INTO stock_movements (product_id, product_name, movement_type, quantity, reason, reference_id, reference_type, created_by, stock_before, stock_after, created_at) VALUES
    (7, 'Chitato', 'IN', 30, 'Penerimaan PO-20260709-002', 2, 'PURCHASE', 1, 3, 33, '2026-07-09 08:30:00'),
    (11, 'Sabun Cuci', 'IN', 25, 'Penerimaan PO-20260709-002', 2, 'PURCHASE', 1, 2, 27, '2026-07-09 08:30:00');
