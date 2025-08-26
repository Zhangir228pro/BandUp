const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,

  // “ип задани€: 'speech', 'sat', 'writing' и т.п.
  type: {
    type: String,
    required: true,
    enum: ['speech', 'sat', 'writing'],
    default: 'writing',
  },

  // ƒл€ речевых заданий Ч путь к аудио
  audioPath: String,

  // ƒл€ SAT-заданий Ч можно хранить текст задачи
  question: String,

  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Assignment', AssignmentSchema);