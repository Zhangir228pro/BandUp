const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Assignment = require('../models/Assignment');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

// Настройка multer для загрузки аудио
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // папка для загрузок
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Middleware для проверки JWT и роли admin
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Нет авторизации' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Токен отсутствует' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Неверный токен' });
  }
}

// POST /assignments/speech — создание речевого задания с загрузкой аудио
router.post('/speech', authMiddleware, upload.single('audio'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Доступ запрещён' });

    const { title, description } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Название и описание обязательны' });

    const audioPath = req.file ? req.file.path : null;

    const assignment = new Assignment({
      title,
      description,
      school: req.user.schoolId,
      createdBy: req.user.id,
      type: 'speech',
      audioPath,
    });

    await assignment.save();
    res.status(201).json({ message: 'Речевое задание создано', assignment });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера', error: error.message });
  }
});

// GET /assignments/:id/feedback — получение обратной связи по заданию (пока заглушка)
router.get('/:id/feedback', authMiddleware, async (req, res) => {
  try {
    // В реальной реализации Айару подключит AI для анализа
    res.json({
      feedback: 'Это заглушка обратной связи. В будущем здесь будет анализ речи.',
      assignmentId: req.params.id
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера', error: error.message });
  }
});

// POST /assignments/sat — создание SAT задания
router.post('/sat', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Доступ запрещён' });

    const { title, description, question } = req.body;
    if (!title || !description || !question) {
      return res.status(400).json({ message: 'Название, описание и вопрос обязательны' });
    }

    const assignment = new Assignment({
      title,
      description,
      question,
      school: req.user.schoolId,
      createdBy: req.user.id,
      type: 'sat',
    });

    await assignment.save();
    res.status(201).json({ message: 'SAT задание создано', assignment });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера', error: error.message });
  }
});

// POST /assignments/check-sat — проверка SAT задачи с подробным решением (заглушка)
router.post('/check-sat', authMiddleware, async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ message: 'Задача и ответ обязательны' });
    }

    // Здесь позже будет реальная логика проверки через AI

    const result = {
      correct: true,
      explanation: 'Решение: 2x + 3 = 7 => 2x = 4 => x = 2',
      steps: [
        'Переносим 3 в правую часть уравнения',
        'Делим обе части уравнения на 2',
        'Получаем x = 2',
      ],
      score: 10,
    };

    res.json({ result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера', error: error.message });
  }
});

module.exports = router;