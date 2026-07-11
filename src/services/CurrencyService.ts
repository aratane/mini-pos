export class CurrencyService {
    private cachedRate: { rate: number; fetchedAt: number } | null = null;
    private CACHE_DURATION = 60 * 60 * 1000; // 1 jam

    async getUSDRate(): Promise<number> {
        if (this.cachedRate && Date.now() - this.cachedRate.fetchedAt < this.CACHE_DURATION) {
            return this.cachedRate.rate;
        }

        try {
            const response = await fetch("https://open.er-api.com/v6/latest/IDR");
            if (!response.ok) {
                throw new Error(`Exchange Rate API error: ${response.status}`);
            }
            const data = await response.json();
            if (data.result !== "success") {
                throw new Error("Exchange Rate API returned error result");
            }
            const rate = data.rates.USD;
            this.cachedRate = { rate, fetchedAt: Date.now() };
            return rate;
        } catch (err) {
            if (this.cachedRate) {
                console.warn("API failed, using cached rate:", err);
                return this.cachedRate.rate;
            }
            throw new Error("Gagal mengambil kurs. Periksa koneksi internet.");
        }
    }

    async convertToUSD(amountIDR: number): Promise<number> {
        const rate = await this.getUSDRate();
        return amountIDR * rate;
    }

    async formatAsUSD(amountIDR: number): Promise<string> {
        const usd = await this.convertToUSD(amountIDR);
        return `USD ${usd.toFixed(2)}`;
    }
}
