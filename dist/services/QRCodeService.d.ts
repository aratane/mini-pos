export declare class QRCodeService {
    private baseUrl;
    generateQR(transactionCode: string, amount: number): Promise<string>;
    renderQR(container: HTMLElement, transactionCode: string, amount: number): Promise<void>;
}
//# sourceMappingURL=QRCodeService.d.ts.map