import type { PaymentStrategy } from "../interfaces/PaymentStrategy.js";
export declare class PaymentModal {
    private modalEl;
    private onConfirm;
    private totalAmount;
    show(totalAmount: number, onConfirm: (strategy: PaymentStrategy) => void): void;
    private attachCashHandlers;
    private attachQRISHandlers;
    private attachQRISPayHandler;
    private attachTransferHandlers;
    private attachTransferPayHandler;
    private attachCancelHandler;
    close(): void;
}
//# sourceMappingURL=PaymentModal.d.ts.map