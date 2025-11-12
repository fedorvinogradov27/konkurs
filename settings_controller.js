const BaseController = require('./base_controller');
const db = require('./database');

class SettingsController extends BaseController {
    constructor() {
        super('settings');
        this.initTable();
    }

    async initTable() {
        const sql = `
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER UNIQUE NOT NULL,
                notifications_enabled BOOLEAN DEFAULT TRUE,
                reminder_lead_time INTEGER DEFAULT 60,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `;
        await db.run(sql);
    }

    // Получение настроек пользователя
    async getByUserId(userId) {
        try {
            const sql = 'SELECT * FROM settings WHERE user_id = ?';
            const settings = await db.get(sql, [userId]);

            if (settings) {
                return { success: true, data: settings };
            } else {
                // Создаем настройки по умолчанию
                const defaultSettings = {
                    user_id: userId,
                    notifications_enabled: true,
                    reminder_lead_time: 60
                };
                return await this.create(defaultSettings);
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Обновление настроек
    async updateSettings(userId, settingsData) {
        try {
            // Проверяем существование настроек
            const existing = await db.get('SELECT id FROM settings WHERE user_id = ?', [userId]);
            
            if (existing) {
                return await this.update(existing.id, settingsData);
            } else {
                return await this.create({ user_id: userId, ...settingsData });
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

module.exports = new SettingsController();