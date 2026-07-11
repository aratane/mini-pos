import type { PaymentStrategy } from "../interfaces/PaymentStrategy.js";
export type CartItem = {
    name: string;
    price: number;
    quantity: number;
};
export declare class TransactionService {
    private cart;
    addItem(item: CartItem): void;
    clearCart(): void;
    calculateTotal(): number;
    getCart(): CartItem[];
    processPayment(strategy: PaymentStrategy): import("../interfaces/PaymentStrategy.js").PaymentResult;
    private displayPaymentResult;
}
//# sourceMappingURL=TransactionService.d.ts.map