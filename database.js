const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        this.db = null;
        this.isConnected = false;
        this.connectionPromise = null;
    }

    async connect() {
        if (this.connectionPromise) {
            return this.connectionPromise;
        }

        this.connectionPromise = new Promise((resolve, reject) => {
            const dbPath = path.join(__dirname, 'educational_planner.db');
            this.db = new sqlite3.Database(dbPath, (err) => {
                if (err) {
                    console.error('Database connection error:', err);
                    reject(err);
                } else {
                    console.log('Connected to SQLite database');
                    this.isConnected = true;
                    resolve(this);
                }
            });
        });

        return this.connectionPromise;
    }

    async run(sql, params = []) {
        await this.connect(); // Гарантируем подключение
        
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    }

    async get(sql, params = []) {
        await this.connect(); // Гарантируем подключение
        
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    async all(sql, params = []) {
        await this.connect(); // Гарантируем подключение
        
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    close() {
        if (this.db) {
            this.db.close();
            this.isConnected = false;
            this.connectionPromise = null;
            console.log('Database connection closed');
        }
    }
}

// Создаем экземпляр БД
const dbInstance = new Database();

module.exports = dbInstance;