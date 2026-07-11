export declare class CurrencyService {
    private cachedRate;
    private CACHE_DURATION;
    getUSDRate(): Promise<number>;
    convertToUSD(amountIDR: number): Promise<number>;
    formatAsUSD(amountIDR: number): Promise<string>;
}
//# sourceMappingURL=CurrencyService.d.ts.map