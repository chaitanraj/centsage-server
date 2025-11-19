const express = require('express');
const cors = require('cors');
require('dotenv').config();
const prisma = require('./prismaClient');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.send(`Server running on port ${port}`);
});

// Get all tasks
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a task
app.post('/api/tasks', async (req, res) => {
  const { title } = req.body;
  try {
    const task = await prisma.task.create({
      data: { title },
    });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle complete
app.put('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Get existing task
    const existing = await prisma.task.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      return res.status(404).json({ error: "Task not found" });
    }

    // 2. Toggle the completed value
    const updated = await prisma.task.update({
      where: { id: Number(id) },
      data: { completed: !existing.completed },
    });

    res.json(updated);

  } catch (err) {
    console.error("PUT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});



// Delete a task
app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.task.delete({
      where: { id: Number(id) },
    });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
