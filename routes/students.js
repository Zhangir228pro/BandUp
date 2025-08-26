const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Student = require('../models/Student');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

// Проверка токена (авторизация)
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

// Создать ученика
router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('req.user:', req.user);
    console.log('req.body:', req.body);

    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Доступ запрещён' });

    const { name, email } = req.body;
    if (!name) return res.status(400).json({ message: 'Имя ученика обязательно' });

    const existing = await Student.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Ученик с таким email уже существует' });

    const student = new Student({
      name,
      email,
      school: new mongoose.Types.ObjectId(req.user.schoolId), // <-- здесь с new
    });

    await student.save();
    res.status(201).json({ message: 'Ученик создан', student });
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ message: 'Ошибка сервера', error: error.message });
  }
});

// Получить список учеников
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Доступ запрещён' });

    const schoolId = req.query.school_id;
    if (!schoolId) return res.status(400).json({ message: 'Параметр school_id обязателен' });

    if (schoolId !== req.user.schoolId) return res.status(403).json({ message: 'Доступ к этой школе запрещён' });

    const students = await Student.find({ school: schoolId });
    res.json({ students });
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ message: 'Ошибка сервера', error: error.message });
  }
});

module.exports = router;