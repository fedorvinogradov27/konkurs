const BaseController = require('./base_controller');
const db = require('./database');

class GradeController extends BaseController {
    constructor() {
        super('grades');
        this.initTable();
    }

    async initTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS grades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                subject_id INTEGER NOT NULL,
                topic TEXT NOT NULL,
                grade REAL NOT NULL,
                date DATETIME DEFAULT CURRENT_TIMESTAMP,
                comment TEXT,
                is_private BOOLEAN DEFAULT TRUE,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
                FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE
            )
        `;
        await db.run(sql);
    }

    // Получение оценок пользователя
    async getByUserId(userId) {
        const sql = `
            SELECT g.*, sub.name as subject_name 
            FROM grades g
            JOIN subjects sub ON g.subject_id = sub.id
            WHERE g.user_id = ?
            ORDER BY g.date DESC
        `;
        
        try {
            const rows = await db.all(sql, [userId]);
            return { success: true, data: rows };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Получение средней оценки по предмету
    async getAverageBySubject(userId, subjectId) {
        const sql = `
            SELECT AVG(grade) as average_grade 
            FROM grades 
            WHERE user_id = ? AND subject_id = ?
        `;
        
        try {
            const result = await db.get(sql, [userId, subjectId]);
            return { 
                success: true, 
                data: { 
                    average_grade: result.average_grade || 0 
                } 
            };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Добавление оценки
    async createGrade(gradeData) {
        return await this.create(gradeData);
    }

    // Обновление оценки
    async updateGrade(id, gradeData) {
        return await this.update(id, gradeData);
    }
}

module.exports = new GradeController();