# Entity Relationship Diagram — Mini POS

## Core Tables (Existing)

```mermaid
erDiagram
    users {
        int id PK
        varchar username UK
        varchar password
        varchar full_name
        varchar role "ADMIN|CASHIER|SUPERVISOR"
        boolean is_active
        datetime created_at
    }

    categories {
        int id PK
        varchar name UK
        datetime created_at
    }

    products {
        int id PK
        varchar sku UK
        varchar name
        decimal price "> 0"
        int stock ">= 0"
        int category_id FK
        text description
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    transactions {
        int id PK
        varchar code UK
        int user_id FK
        decimal total_amount
        varchar payment_method
        varchar status "PENDING|SUCCESS|FAILED"
        datetime transaction_date
        datetime created_at
    }

    transaction_details {
        int id PK
        int transaction_id FK
        int product_id FK
        varchar product_name
        int quantity
        decimal price
        decimal subtotal
        datetime created_at
    }

    users ||--o{ transactions : "melakukan"
    products ||--o{ transaction_details : "terjual"
    transactions ||--|{ transaction_details : "berisi"
    products ||--|| categories : "dalam"
```

## Inventory & Supplier Tables (New)

```mermaid
erDiagram
    suppliers ||--o{ purchase_orders : "memiliki"
    suppliers {
        int id PK
        varchar name UK
        varchar contact
        varchar email
        varchar address
        boolean is_active
        datetime created_at
    }

    purchase_orders ||--|{ po_items : "berisi"
    purchase_orders {
        int id PK
        varchar code UK
        int supplier_id FK
        varchar status "DRAFT|ORDERED|RECEIVED|CANCELLED"
        decimal total_amount
        int created_by FK
        int received_by FK
        datetime ordered_at
        datetime received_at
        text notes
        datetime created_at
    }

    po_items {
        int id PK
        int purchase_order_id FK
        int product_id FK
        varchar product_name
        int quantity
        decimal unit_price
        decimal subtotal
        datetime created_at
    }

    stock_movements {
        int id PK
        int product_id FK
        varchar movement_type "IN|OUT|ADJUSTMENT"
        int quantity
        int stock_before
        int stock_after
        varchar reference_type
        int reference_id
        varchar reason
        int created_by FK
        datetime created_at
    }

    products ||--o{ po_items : "dipesan"
    products ||--o{ stock_movements : "dictatat"
    users ||--o{ purchase_orders : "membuat"
    users ||--o{ stock_movements : "mencatat"
```

## Ringkasan 9 Tabel

| Tabel | Keterangan | Baru? |
|-------|-----------|-------|
| `users` | Login, role, data user | |
| `categories` | Kategori produk | |
| `products` | Produk dengan SKU, harga, stok | |
| `transactions` | Header transaksi penjualan | |
| `transaction_details` | Item detail transaksi | |
| `suppliers` | Data supplier dengan soft delete | ✅ NEW |
| `purchase_orders` | Purchase Order dengan state machine | ✅ NEW |
| `po_items` | Item dalam setiap PO | ✅ NEW |
| `stock_movements` | Riwayat pergerakan stok (immutable) | ✅ NEW |
