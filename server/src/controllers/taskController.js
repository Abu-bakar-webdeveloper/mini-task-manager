import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { getIO } from '../utils/socket.js';

export const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required'
      });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!project) {
      return res.status(404).json({ 
        success: false,
        message: 'Project not found' 
      });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      project: project._id,
      user: req.user._id
    });

    const populatedTask = await Task.findById(task._id)
      .populate('user', 'username')
      .populate('project', 'name');

    // Emit real-time update
    const io = getIO();
    io.to(project._id.toString()).emit('taskCreated', populatedTask);

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('project');

    if (!task) {
      return res.status(404).json({ 
        success: false,
        message: 'Task not found' 
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority, dueDate },
      { new: true, runValidators: true }
    ).populate('user', 'username')
     .populate('project', 'name');

    // Emit real-time update
    const io = getIO();
    io.to(task.project._id.toString()).emit('taskUpdated', updatedTask);

    res.json({
      success: true,
      data: updatedTask
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('project');

    if (!task) {
      return res.status(404).json({ 
        success: false,
        message: 'Task not found' 
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Emit real-time update
    const io = getIO();
    io.to(task.project._id.toString()).emit('taskDeleted', req.params.id);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
};

export const getTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'username')
      .populate('project', 'name');

    if (!task) {
      return res.status(404).json({ 
        success: false,
        message: 'Task not found' 
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
};