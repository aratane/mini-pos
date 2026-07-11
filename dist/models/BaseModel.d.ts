export declare abstract class BaseModel {
    private _id;
    private _createdAt;
    constructor(id: number);
    get id(): number;
    get createdAt(): Date;
    abstract validate(): boolean;
    toString(): string;
}
//# sourceMappingURL=BaseModel.d.ts.map