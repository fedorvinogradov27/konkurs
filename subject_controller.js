const BaseController = require('./base_controller');
const db = require('./database');

class SubjectController extends BaseController {
    constructor() {
        super('subjects');
        this.initTable();
    }

    async initTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS subjects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                color_hex TEXT DEFAULT '#3498db',
                is_public BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `;
        await db.run(sql);
    }

    // Получение предметов пользователя
    async getByUserId(userId) {
        return await this.getAll({ user_id: userId });
    }

    // Создание предмета
    async createSubject(subjectData) {
        return await this.create(subjectData);
    }

    // Обновление предмета
    async updateSubject(id, subjectData) {
        return await this.update(id, subjectData);
    }

    // Удаление предмета
    async deleteSubject(id) {
        return await this.delete(id);
    }
}

module.exports = new SubjectController();