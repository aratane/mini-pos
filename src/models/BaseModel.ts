export abstract class BaseModel {
    private _id: number;
    private _createdAt: Date;

    constructor(id: number) {
        if (id <= 0) throw new Error("ID harus lebih dari 0");
        this._id = id;
        this._createdAt = new Date();
    }

    get id(): number {
        return this._id;
    }

    get createdAt(): Date {
        return this._createdAt;
    }

    abstract validate(): boolean;

    toString(): string {
        return `[${this.constructor.name}#${this._id}]`;
    }
}