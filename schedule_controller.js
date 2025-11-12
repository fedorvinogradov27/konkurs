const BaseController = require('./base_controller');
const db = require('./database');

class ScheduleController extends BaseController {
    constructor() {
        super('schedules');
        this.initTable();
    }

    async initTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS schedules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                subject_id INTEGER NOT NULL,
                day_of_week TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT NOT NULL,
                location TEXT,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
                FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE
            )
        `;
        await db.run(sql);
    }

    // Получение расписания пользователя
    async getByUserId(userId) {
        const sql = `
            SELECT s.*, sub.name as subject_name, sub.color_hex 
            FROM schedules s
            JOIN subjects sub ON s.subject_id = sub.id
            WHERE s.user_id = ?
            ORDER BY 
                CASE s.day_of_week
                    WHEN 'Monday' THEN 1
                    WHEN 'Tuesday' THEN 2
                    WHEN 'Wednesday' THEN 3
                    WHEN 'Thursday' THEN 4
                    WHEN 'Friday' THEN 5
                    WHEN 'Saturday' THEN 6
                    WHEN 'Sunday' THEN 7
                END,
                s.start_time
        `;
        
        try {
            const rows = await db.all(sql, [userId]);
            return { success: true, data: rows };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Получение расписания на конкретный день
    async getByDay(userId, dayOfWeek) {
        const sql = `
            SELECT s.*, sub.name as subject_name, sub.color_hex 
            FROM schedules s
            JOIN subjects sub ON s.subject_id = sub.id
            WHERE s.user_id = ? AND s.day_of_week = ?
            ORDER BY s.start_time
        `;
        
        try {
            const rows = await db.all(sql, [userId, dayOfWeek]);
            return { success: true, data: rows };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Создание занятия
    async createSchedule(scheduleData) {
        return await this.create(scheduleData);
    }

    // Обновление занятия
    async updateSchedule(id, scheduleData) {
        return await this.update(id, scheduleData);
    }
}

module.exports = new ScheduleController();