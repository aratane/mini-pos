import { User } from "../models/User.js";
import { DatabaseConnection, type SqlJsDatabase } from "../database/connection.js";
import { NotFoundError, ValidationError, DatabaseError } from "../errors/AppError.js";

interface UserRow {
    id: number;
    username: string;
    password: string;
    full_name: string;
    role: string;
    is_active: number;
    created_at: string;
}

/**
 * User Repository — akses data user melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 * Password disimpan apa adanya (akan di-hash di service layer nanti).
 */
export class UserRepository {
    private db: SqlJsDatabase;

    constructor() {
        this.db = DatabaseConnection.getInstance();
    }

    /**
     * Ambil semua user aktif.
     */
    findAll(): User[] {
        const rows = this.db
            .prepare("SELECT * FROM users WHERE is_active = 1 ORDER BY username")
            .all() as UserRow[];
        return rows.map(row => this.mapToUser(row));
    }

    /**
     * Cari user berdasarkan ID.
     * @throws NotFoundError jika user tidak ditemukan
     */
    findById(id: number): User {
        const row = this.db
            .prepare("SELECT * FROM users WHERE id = ?")
            .get(id) as UserRow | undefined;
        if (!row) {
            throw new NotFoundError(`User dengan ID ${id} tidak ditemukan`);
        }
        return this.mapToUser(row);
    }

    /**
     * Cari user berdasarkan username.
     */
    findByUsername(username: string): User | undefined {
        const row = this.db
            .prepare("SELECT * FROM users WHERE username = ?")
            .get(username.toLowerCase().trim()) as UserRow | undefined;
        return row ? this.mapToUser(row) : undefined;
    }

    /**
     * Buat user baru.
     * @throws ValidationError jika username sudah digunakan
     * @throws DatabaseError jika operasi database gagal
     */
    create(data: {
        username: string;
        password: string;
        fullName: string;
        role: string;
    }): User {
        // Validasi role
        const validRoles = ["ADMIN", "CASHIER"];
        const role = data.role.toUpperCase();
        if (!validRoles.includes(role)) {
            throw new ValidationError(`Role harus salah satu dari: ${validRoles.join(", ")}`);
        }

        try {
            const result = this.db
                .prepare(
                    "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)"
                )
                .run(
                    data.username.toLowerCase().trim(),
                    data.password,
                    data.fullName.trim(),
                    role
                );
            return this.findById(result.lastInsertRowid as number);
        } catch (err: any) {
            const msg = err.message ?? "";
            if (msg.includes("UNIQUE constraint failed")) {
                throw new ValidationError(`Username "${data.username}" sudah digunakan`);
            }
            throw new DatabaseError("Gagal menyimpan user", err);
        }
    }

    /**
     * Update data user.
     * @throws NotFoundError jika user tidak ditemukan
     */
    update(
        id: number,
        data: {
            fullName?: string;
            isActive?: boolean;
        }
    ): User {
        this.findById(id); // Pastikan ada

        try {
            const isActiveVal = data.isActive !== undefined ? (data.isActive ? 1 : 0) : null;
            this.db
                .prepare(
                    `UPDATE users SET
                        full_name = COALESCE(?, full_name),
                        is_active = COALESCE(?, is_active)
                     WHERE id = ?`
                )
                .run(data.fullName?.trim() ?? null, isActiveVal, id);
            return this.findById(id);
        } catch (err: any) {
            throw new DatabaseError(`Gagal update user ID ${id}`, err);
        }
    }

    /**
     * Mapping dari database row ke domain object User.
     * Catatan: User model tidak memiliki field role, jadi kita simpan data role
     * hanya di database. Untuk role-based logic, gunakan class turunan (Admin/Cashier).
     */
    private mapToUser(row: UserRow): User {
        const user = new User(row.id, row.username, row.password, row.full_name);
        if (row.is_active === 0) {
            user.deactivate();
        }
        return user;
    }
}
