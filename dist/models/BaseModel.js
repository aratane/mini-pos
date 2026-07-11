export class BaseModel {
    _id;
    _createdAt;
    constructor(id) {
        if (id <= 0)
            throw new Error("ID harus lebih dari 0");
        this._id = id;
        this._createdAt = new Date();
    }
    get id() {
        return this._id;
    }
    get createdAt() {
        return this._createdAt;
    }
    toString() {
        return `[${this.constructor.name}#${this._id}]`;
    }
}
//# sourceMappingURL=BaseModel.js.map