import { BaseModel } from "../models/BaseModel.js";
export declare abstract class BaseRepository<T extends BaseModel> {
    protected items: T[];
    add(item: T): void;
    findById(id: number): T | undefined;
    getAll(): T[];
    delete(id: number): boolean;
    count(): number;
    abstract search(keyword: string): T[];
    update(item: T): boolean;
}
//# sourceMappingURL=BaseRepository.d.ts.map