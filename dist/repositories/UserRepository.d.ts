import { User } from "../models/User.js";
/**
 * User Repository — akses data user melalui SQLite.
 * Semua query menggunakan prepared statements untuk mencegah SQL injection.
 * Password disimpan apa adanya (akan di-hash di service layer nanti).
 */
export declare class UserRepository {
    private db;
    constructor();
    /**
     * Ambil semua user aktif.
     */
    findAll(): User[];
    /**
     * Cari user berdasarkan ID.
     * @throws NotFoundError jika user tidak ditemukan
     */
    findById(id: number): User;
    /**
     * Cari user berdasarkan username.
     */
    findByUsername(username: string): User | undefined;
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
    }): User;
    /**
     * Update data user.
     * @throws NotFoundError jika user tidak ditemukan
     */
    update(id: number, data: {
        fullName?: string;
        isActive?: boolean;
    }): User;
    /**
     * Mapping dari database row ke domain object User.
     * Catatan: User model tidak memiliki field role, jadi kita simpan data role
     * hanya di database. Untuk role-based logic, gunakan class turunan (Admin/Cashier).
     */
    private mapToUser;
}
//# sourceMappingURL=UserRepository.d.ts.map