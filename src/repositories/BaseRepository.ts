import { BaseModel } from "../models/BaseModel.js";

export abstract class BaseRepository<T extends BaseModel> {
    protected items: T[] = [];

    add(item: T): void {
        if (this.items.some(existing => existing.id === item.id)) {
            throw new Error(`Item dengan ID ${item.id} sudah ada`);
        }
        this.items.push(item);
    }

    findById(id: number): T | undefined {
        return this.items.find(item => item.id === id);
    }

    getAll(): T[] {
        return [...this.items];
    }

    delete(id: number): boolean {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1) return false;
        this.items.splice(index, 1);
        return true;
    }

    count(): number {
        return this.items.length;
    }

    abstract search(keyword: string): T[];

    update(item: T): boolean {
        const index = this.items.findIndex(existing => existing.id === item.id);
        if (index === -1) return false;
        this.items[index] = item;
        return true;
    }
}