const db = require('./database');

class BaseController {
    constructor(tableName) {
        this.tableName = tableName;
    }

    async create(data) {
        try {
            const keys = Object.keys(data);
            const values = Object.values(data);
            const placeholders = keys.map(() => '?').join(', ');
            const columns = keys.join(', ');

            const sql = `INSERT INTO ${this.tableName} (${columns}) VALUES (${placeholders})`;
            const result = await db.run(sql, values);
            
            return {
                success: true,
                data: { id: result.id, ...data },
                message: 'Record created successfully'
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getById(id) {
        try {
            const sql = `SELECT * FROM ${this.tableName} WHERE id = ?`;
            const row = await db.get(sql, [id]);
            
            if (row) {
                return {
                    success: true,
                    data: row
                };
            } else {
                return {
                    success: false,
                    error: 'Record not found'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getAll(conditions = {}) {
        try {
            let sql = `SELECT * FROM ${this.tableName}`;
            const params = [];

            if (Object.keys(conditions).length > 0) {
                const whereClause = Object.keys(conditions).map(key => `${key} = ?`).join(' AND ');
                sql += ` WHERE ${whereClause}`;
                Object.values(conditions).forEach(value => params.push(value));
            }

            const rows = await db.all(sql, params);
            return {
                success: true,
                data: rows
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async update(id, data) {
        try {
            const updates = Object.keys(data).map(key => `${key} = ?`).join(', ');
            const values = [...Object.values(data), id];

            const sql = `UPDATE ${this.tableName} SET ${updates} WHERE id = ?`;
            const result = await db.run(sql, values);

            if (result.changes > 0) {
                return {
                    success: true,
                    data: { id, ...data },
                    message: 'Record updated successfully'
                };
            } else {
                return {
                    success: false,
                    error: 'Record not found'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async delete(id) {
        try {
            const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
            const result = await db.run(sql, [id]);

            if (result.changes > 0) {
                return {
                    success: true,
                    message: 'Record deleted successfully'
                };
            } else {
                return {
                    success: false,
                    error: 'Record not found'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = BaseController;