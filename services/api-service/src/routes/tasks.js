const express = require('express');
const Task = require('../models/Task');

const router = express.Router();

// Get all tasks for the authenticated user (optionally filtered by projectId)
router.get('/', async (req, res) => {
    try {
        const { projectId } = req.query;

        const filter = { userId: req.user.userId };
        if (projectId) {
            filter.projectId = projectId;
        }

        const tasks = await Task.find(filter).sort({ createdAt: -1 });

        res.json({ tasks });
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

// Get a single task
router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ task });
    } catch (error) {
        console.error('Get task error:', error);
        res.status(500).json({ error: 'Failed to fetch task' });
    }
});

// Create a new task
router.post('/', async (req, res) => {
    try {
        const { title, description, status, projectId } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Task title is required' });
        }

        if (!projectId) {
            return res.status(400).json({ error: 'Project ID is required' });
        }

        const task = new Task({
            title,
            description: description || '',
            status: status || 'TODO',
            projectId,
            userId: req.user.userId
        });

        await task.save();

        res.status(201).json({
            message: 'Task created successfully',
            task
        });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ error: 'Failed to create task' });
    }
});

// Update a task
router.put('/:id', async (req, res) => {
    try {
        const { title, description, status } = req.body;

        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (status !== undefined) {
            if (!['TODO', 'IN_PROGRESS', 'DONE'].includes(status)) {
                return res.status(400).json({
                    error: 'Invalid status. Must be TODO, IN_PROGRESS, or DONE'
                });
            }
            task.status = status;
        }

        await task.save();

        res.json({
            message: 'Task updated successfully',
            task
        });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ error: 'Failed to update task' });
    }
});

// Delete a task
router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ error: 'Failed to delete task' });
    }
});

module.exports = router;
