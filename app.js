const express = require('express');
const db = require('./database');
const userController = require('./user_controller');
const subjectController = require('./subject_controller');
const scheduleController = require('./schedule_controller');
const homeworkController = require('./homework_controller');
const gradeController = require('./grade_controller');
const settingsController = require('./settings_controller');


const bodyParser = require('body-parser');

const PORT = process.env.PORT || 8080

const app = express()

app.use(bodyParser.json({limit: '500mb'}))


app.listen(PORT, () => console.log(`Сервер запущен с портом: ${PORT}`))

// Middleware для инициализации БД
app.use(async (req, res, next) => {
    try {
        await db.connect();
        next();
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Database connection failed' 
        });
    }
});

// Тестовый маршрут
app.get('/', (req, res) => {
    res.json({ 
            success: true,
        message: 'Educational Planner API is running!',
        timestamp: new Date().toISOString()
    });
});

// Маршруты пользователей
app.post('/api/register', async (req, res) => {
    const result = await userController.register(req.body);
    res.json(result);
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const result = await userController.login(email, password);
    res.json(result);
});

// Маршруты предметов
app.get('/api/users/:userId/subjects', async (req, res) => {
    const result = await subjectController.getByUserId(req.params.userId);
    res.json(result);
});

app.post('/api/subjects', async (req, res) => {
    const result = await subjectController.createSubject(req.body);
    res.json(result);
});

// Маршруты домашних заданий
app.get('/api/users/:userId/homeworks', async (req, res) => {
    const result = await homeworkController.getByUserId(req.params.userId, req.query);
    res.json(result);
});

 
// Обработка graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down server...');
    db.close();
    process.exit(0);
});