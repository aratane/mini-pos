interface UserData {
    id: number;
    username: string;
    fullName: string;
    role: string;
    isActive: boolean;
}
export declare class UserView {
    private tableBody;
    private form;
    private idInput;
    private usernameInput;
    private passwordInput;
    private fullNameInput;
    private roleSelect;
    private formTitle;
    private cancelBtn;
    constructor();
    renderUsers(users: UserData[]): void;
    renderRoleBadge(role: string): string;
    populateForm(user: UserData): void;
    resetForm(): void;
    getFormData(): {
        id: number | null;
        username: string;
        password: string;
        fullName: string;
        role: string;
    };
    onEdit(callback: (id: number) => void): void;
    onDelete(callback: (id: number) => void): void;
    onSubmit(callback: (data: ReturnType<UserView["getFormData"]>) => void): void;
    onCancel(callback: () => void): void;
}
export {};
//# sourceMappingURL=UserView.d.ts.map