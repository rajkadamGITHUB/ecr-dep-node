const express = require('express');
const path = require('path');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// Serve frontend static assets
app.use(express.static(path.join(__dirname, 'public')));

// API: Get all Q&A pairs
app.get('/api/qa', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM qa_pairs ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database fetch failed' });
  }
});

// API: Post a new Q&A pair
app.post('/api/qa', async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: 'Both fields are required' });
  }
  try {
    const result = await db.query(
      'INSERT INTO qa_pairs (question, answer) VALUES ($1, $2) RETURNING *',
      [question, answer]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database insert failed' });
  }
});

// Health check endpoint for AWS load balancers
app.get('/health', (req, res) => res.status(200).send('OK'));

app.listen(PORT, () => {
  console.log(`Application tier listening smoothly on port ${PORT}`);
});