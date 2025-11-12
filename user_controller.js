// Импортируем необходимые модули
const e = require('express');
const BaseController = require('./base_controller'); // Базовый контроллер с общими методами CRUD
const db = require('./database'); // Модуль для работы с базой данных
const bcrypt = require('bcrypt'); // Библиотека для хэширования паролей

/**
 * Класс UserController - контроллер для управления пользователями
 * Наследует базовые CRUD операции от BaseController и добавляет специфичные методы
 */
class UserController extends BaseController {
    /**
     * Конструктор класса UserController
     * Вызывает конструктор родительского класса с именем таблицы 'users'
     */
    constructor() {
        super('users'); // Передаем имя таблицы в базовый контроллер
    }

    /**
     * Регистрация нового пользователя
     * @param {Object} userData - Данные пользователя для регистрации
     * @param {string} userData.name - Имя пользователя
     * @param {string} userData.email - Email пользователя
     * @param {string} userData.password - Пароль пользователя
     * @returns {Promise<Object>} Результат операции регистрации
     */
    async register(userData) {
        try {
            // Деструктуризация данных пользователя из запроса
            const { name, email, password } = userData;
            console.log(name)
            console.log(password)
            console.log(email)

            // Проверка существования пользователя с таким email
            const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);
            if (existingUser) {
                return { 
                    success: false, 
                    error: 'Email already exists' // Возвращаем ошибку если email уже занят
                };
            }

            // Хэширование пароля для безопасного хранения
            // saltRounds - количество раундов хэширования (чем больше, тем безопаснее, но медленнее)
            const saltRounds = 10;
            const passwordHash = await bcrypt.hash(password, saltRounds);
            
            // Генерация соли для дополнительного шифрования данных
            const encryptionSalt = await bcrypt.genSalt(10);

            // SQL запрос для вставки нового пользователя в базу данных
            const sql = `
                INSERT INTO users (name, email, password_hash, encryption_salt) 
                VALUES (?, ?, ?, ?)
            `;
            
            // Выполнение запроса к базе данных
            const result = await db.run(sql, [name, email, passwordHash, encryptionSalt]);

            // Возвращаем успешный результат с данными пользователя (без пароля)
            return {
                success: true,
                data: {
                    id: result.id, // ID нового пользователя
                    name, // Имя пользователя
                    email, // Email пользователя
                    is_active: true // Статус активности
                },
                message: 'User registered successfully' // Сообщение об успешной регистрации
            };
        } catch (error) {
            // Обработка ошибок при регистрации
            return { 
                success: false, 
                error: error.message // Возвращаем сообщение об ошибке
            };
        }
    }

    /**
     * Аутентификация пользователя (вход в систему)
     * @param {string} email - Email пользователя
     * @param {string} password - Пароль пользователя
     * @returns {Promise<Object>} Результат операции аутентификации
     */
    async login(email, password) {
        try {
            // SQL запрос для поиска активного пользователя по email
            const sql = 'SELECT * FROM users WHERE email = ? AND is_active = TRUE';
            const user = await db.get(sql, [email]);

            // Проверка существования пользователя
            if (!user) {
                return { 
                    success: false, 
                    error: 'Invalid credentials' // Общее сообщение для безопасности
                };
            }

            // Сравнение введенного пароля с хэшем из базы данных
            const isValidPassword = await bcrypt.compare(password, user.password_hash);
            if (!isValidPassword) {
                return { 
                    success: false, 
                    error: 'Invalid credentials' // Общее сообщение для безопасности
                };
            }

            // Удаляем чувствительные данные из объекта пользователя перед возвратом
            // Не возвращаем хэш пароля и соль шифрования клиенту
            const { password_hash, encryption_salt, ...userData } = user;
            
            // Возвращаем успешный результат с данными пользователя
            return {
                success: true,
                data: userData, // Данные пользователя без чувствительной информации
                message: 'Login successful' // Сообщение об успешном входе
            };
        } catch (error) {
            // Обработка ошибок при аутентификации
            return { 
                success: false, 
                error: error.message // Возвращаем сообщение об ошибке
            };
        }
    }

    /**
     * Деактивация пользователя (мягкое удаление)
     * @param {number} userId - ID пользователя для деактивации
     * @returns {Promise<Object>} Результат операции деактивации
     */
    async deactivateUser(userId) {
        // Используем метод update из базового контроллера
        // Устанавливаем флаг is_active в false вместо физического удаления
        return await this.update(userId, { is_active: false });
    }

    // Дополнительные методы могут быть добавлены здесь:
    // - resetPassword() - сброс пароля
    // - updateProfile() - обновление профиля
    // - changePassword() - изменение пароля
    // - getUserStats() - получение статистики пользователя
}

// Создаем экземпляр контроллера для использования в приложении
// Паттерн Singleton гарантирует один экземпляр на все приложение
const userController = new UserController();

// Экспортируем экземпляр контроллера для использования в других модулях
module.exports = userController;