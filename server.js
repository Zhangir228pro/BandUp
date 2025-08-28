const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Подключение к MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Роуты
app.use('/schools', require('./routes/schools'));
app.use('/admins', require('./routes/admins'));
app.use('/login', require('./routes/auth'));
app.use('/students', require('./routes/students'));
app.use('/assignments', require('./routes/assignments'));

// Корневой маршрут
app.get("/", (req, res) => {
  res.send("✅ Backend is running on Render!");
});

// Запуск сервера
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
