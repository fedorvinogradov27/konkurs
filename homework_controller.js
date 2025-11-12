const BaseController = require('./base_controller');
const db = require('./database');

class HomeworkController extends BaseController {
    constructor() {
        super('homeworks');
        this.initTable();
    }

    async initTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS homeworks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                subject_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                priority TEXT DEFAULT 'medium',
                deadline DATETIME NOT NULL,
                is_completed BOOLEAN DEFAULT FALSE,
                is_private BOOLEAN DEFAULT TRUE,
                reminder_time DATETIME,
                reminder_id TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
                FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE
            )
        `;
        await db.run(sql);
    }

    // Получение домашних заданий пользователя
    async getByUserId(userId, filters = {}) {
        let sql = `
            SELECT h.*, sub.name as subject_name, sub.color_hex 
            FROM homeworks h
            JOIN subjects sub ON h.subject_id = sub.id
            WHERE h.user_id = ?
        `;
        const params = [userId];

        if (filters.is_completed !== undefined) {
            sql += ' AND h.is_completed = ?';
            params.push(filters.is_completed);
        }

        if (filters.priority) {
            sql += ' AND h.priority = ?';
            params.push(filters.priority);
        }

        sql += ' ORDER BY h.deadline ASC';

        try {
            const rows = await db.all(sql, params);
            return { success: true, data: rows };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Получение просроченных заданий
    async getOverdue(userId) {
        const sql = `
            SELECT h.*, sub.name as subject_name 
            FROM homeworks h
            JOIN subjects sub ON h.subject_id = sub.id
            WHERE h.user_id = ? AND h.deadline < datetime('now') AND h.is_completed = FALSE
            ORDER BY h.deadline ASC
        `;
        
        try {
            const rows = await db.all(sql, [userId]);
            return { success: true, data: rows };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Отметка как выполненного
    async markAsCompleted(id) {
        return await this.update(id, { 
            is_completed: true,
            reminder_time: null // Убираем напоминание для выполненных
        });
    }

    // Создание домашнего задания
    async createHomework(homeworkData) {
        return await this.create(homeworkData);
    }

    // Обновление домашнего задания
    async updateHomework(id, homeworkData) {
        return await this.update(id, homeworkData);
    }
}

module.exports = new HomeworkController();