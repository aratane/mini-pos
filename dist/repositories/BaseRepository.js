import { BaseModel } from "../models/BaseModel.js";
export class BaseRepository {
    items = [];
    add(item) {
        if (this.items.some(existing => existing.id === item.id)) {
            throw new Error(`Item dengan ID ${item.id} sudah ada`);
        }
        this.items.push(item);
    }
    findById(id) {
        return this.items.find(item => item.id === id);
    }
    getAll() {
        return [...this.items];
    }
    delete(id) {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1)
            return false;
        this.items.splice(index, 1);
        return true;
    }
    count() {
        return this.items.length;
    }
    update(item) {
        const index = this.items.findIndex(existing => existing.id === item.id);
        if (index === -1)
            return false;
        this.items[index] = item;
        return true;
    }
}
//# sourceMappingURL=BaseRepository.js.map