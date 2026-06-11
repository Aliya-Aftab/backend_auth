// src/routes/taskRoutes.js
const express = require('express');
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');  
const router = express.Router();

// All task routes require an active token
router.use(authMiddleware.protect);

router.route('/')
  .get(taskController.getAllTasks)
  .post(taskController.createTask);

router.route('/:id')
  .put(taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;