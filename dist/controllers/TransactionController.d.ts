export declare class TransactionController {
    private api;
    private paymentModal;
    private receiptView;
    private cart;
    private productSelect;
    private quantityInput;
    private cartTableBody;
    private cartTotalEl;
    private cartItemCountEl;
    private messageDiv;
    private checkoutBtn;
    private clearCartBtn;
    private cartForm;
    private products;
    constructor();
    init(): Promise<void>;
    private loadProducts;
    private handleAddToCart;
    private getSessionUserId;
    private handleCheckout;
    private extractPayment;
    private clearCart;
    private renderCart;
    private showSuccess;
    private showError;
}
//# sourceMappingURL=TransactionController.d.ts.map