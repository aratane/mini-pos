# Class Diagram — Mini POS

```mermaid
classDiagram
    class BaseModel {
        <<abstract>>
        #id: number
        #createdAt: Date
        +validate(): boolean
        +toString(): string
    }

    class User {
        -_username: string
        -_password: string
        -_fullName: string
        -_role: string
        -_isActive: boolean
        +get role(): string
        +hasAccess(feature): boolean
    }

    class Admin {
        +get role(): string
        +hasAccess(feature): boolean
    }

    class Cashier {
        +get role(): string
        +hasAccess(feature): boolean
    }

    class Supervisor {
        +get role(): string
        +hasAccess(feature): boolean
    }

    class Product {
        -_sku: string
        -_name: string
        -_price: number
        -_stock: number
        -_categoryId: number
        +get isLowStock(): boolean
        +toDisplayString(): string
        +toDetailString(): string
    }

    class Category {
        -_name: string
        +toDisplayString(): string
        +toDetailString(): string
    }

    class Supplier {
        -_name: string
        -_contact: string
        -_isActive: boolean
        +toDisplayString(): string
        +toDetailString(): string
    }

    class PurchaseOrder {
        -_status: POStatus
        -_items: PurchaseOrderItem[]
        +transition(newStatus): void
    }

    class StockMovement {
        -_movementType: MovementType
        -_stockBefore: number
        -_stockAfter: number
    }

    class Displayable {
        <<interface>>
        +toDisplayString(): string
        +toDetailString(): string
    }

    class PaymentStrategy {
        <<interface>>
        +getType(): string
        +validatePayment(total): boolean
        +processPayment(total): PaymentResult
    }

    class StockObserver {
        <<interface>>
        +notify(product, oldStock, newStock, movementType): void
    }

    class CashPayment
    class QRISPayment
    class TransferPayment
    class CreditCardPayment

    class PaymentFactory {
        +create(options): PaymentStrategy
    }

    class InventoryService {
        -observers: StockObserver[]
        +subscribe(observer): void
        +recordMovement(...): StockMovement
    }

    class LowStockAlertObserver
    class AutoPurchaseObserver

    BaseModel <|-- User
    BaseModel <|-- Product
    BaseModel <|-- Category
    BaseModel <|-- Supplier
    BaseModel <|-- PurchaseOrder
    BaseModel <|-- StockMovement

    User <|-- Admin
    User <|-- Cashier
    User <|-- Supervisor

    Displayable <|.. Product
    Displayable <|.. Category
    Displayable <|.. Supplier

    PaymentStrategy <|.. CashPayment
    PaymentStrategy <|.. QRISPayment
    PaymentStrategy <|.. TransferPayment
    PaymentStrategy <|.. CreditCardPayment

    PaymentFactory --> PaymentStrategy

    StockObserver <|.. LowStockAlertObserver
    StockObserver <|.. AutoPurchaseObserver
    InventoryService o-- StockObserver
```
