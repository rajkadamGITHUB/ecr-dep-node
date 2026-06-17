const express = require('express');
const path = require('path');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: Get all Q&A pairs (With optional Search)
app.get('/api/qa', async (req, res) => {
  const searchQuery = req.query.search;
  try {
    let query = 'SELECT * FROM qa_pairs ORDER BY upvotes DESC, created_at DESC';
    let params = [];

    if (searchQuery) {
      // ILIKE is PostgreSQL's case-insensitive search
      query = 'SELECT * FROM qa_pairs WHERE question ILIKE $1 OR answer ILIKE $1 ORDER BY upvotes DESC, created_at DESC';
      params = [`%${searchQuery}%`];
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database fetch failed' });
  }
});

// API: Post a new Q&A pair
app.post('/api/qa', async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) return res.status(400).json({ error: 'Both fields required' });
  
  try {
    const result = await db.query(
      'INSERT INTO qa_pairs (question, answer) VALUES ($1, $2) RETURNING *',
      [question, answer]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database insert failed' });
  }
});

// API: Upvote a specific Q&A
app.put('/api/qa/:id/upvote', async (req, res) => {
  try {
    const result = await db.query(
      'UPDATE qa_pairs SET upvotes = upvotes + 1 WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Upvote failed' });
  }
});

// API: Delete all Q&A pairs
app.delete('/api/qa', async (req, res) => {
  try {
    await db.query('TRUNCATE TABLE qa_pairs RESTART IDENTITY');
    res.status(200).json({ message: 'Feed cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Database delete failed' });
  }
});

app.get('/health', (req, res) => res.status(200).send('OK'));

app.listen(PORT, () => {
  console.log(`Application tier listening smoothly on port ${PORT}`);
});