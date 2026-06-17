const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Auto-initialize table so the app works out-of-the-box
const initDb = async () => {
  const queryText = `
    CREATE TABLE IF NOT EXISTS qa_pairs (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(queryText);
    console.log("Database table 'qa_pairs' is ready.");
  } catch (err) {
    console.error("Error initializing database table:", err);
  }
};

initDb();

module.exports = {
  query: (text, params) => pool.query(text, params),
};