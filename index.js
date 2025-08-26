const express = require('express');  // Это как основа дома — Express
const dotenv = require('dotenv');    // Для секретов из .env
const mongoose = require('mongoose'); // Для коробки с данными (MongoDB)
const bodyParser = require('body-parser'); // Чтобы понимать сообщения от пользователей

dotenv.config();  // Загружаем секреты из .env, как из сундука

const app = express();  // Создаём сервер, как новую машину
app.use(bodyParser.json());  // Учим сервер понимать язык JSON (это как письма в бутылке)

// Подключаемся к MongoDB — к твоей коробке
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Подключились к базе данных! Ура!'))  // Если всё ок, сервер скажет это в консоли
  .catch(err => console.log('Ошибка подключения: ' + err));  // Если проблема, покажет ошибку

// Простой тест: если кто-то заходит на главную (как в браузере), сервер отвечает "Привет!"
app.get('/', (req, res) => {
  res.send('Привет, это backend Mind2! Всё работает!');
});

// Запускаем сервер на порту из .env (это как открыть дверь)
const port = process.env.PORT || 3000;  // Если в .env нет PORT, используем 3000
app.listen(port, () => {
  console.log(`Сервер работает на порту ${port}! Зайди в браузер на http://localhost:${port}`);
});