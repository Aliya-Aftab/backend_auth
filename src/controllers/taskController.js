const Task = require('../models/Task');

exports.getAllTasks = async (req, res, next) => {
  try {
    let tasks;
    // Admin reads ALL tasks; User reads only THEIR tasks
    if (req.user.role === 'admin') {
      tasks = await Task.find().populate('user', 'name email');
    } else {
      tasks = await Task.find({ user: req.user.id });
    }

    res.status(200).json({ status: 'success', results: tasks.length, data: { tasks } });
  } catch (err) {
    next(err);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const newTask = await Task.create({ title, description, user: req.user.id });
    
    res.status(201).json({ status: 'success', data: { task: newTask } });
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ status: 'fail', message: 'No task found with that ID' });

    // Ensure resource ownership unless the actor is an Admin
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Unauthorized modification attempt.' });
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ status: 'success', data: { task } });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ status: 'fail', message: 'No task found with that ID' });

    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Unauthorized modification attempt.' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.status(204).json({ status: 'success', data: null });
  } catch (err) {
    next(err);
  }
};