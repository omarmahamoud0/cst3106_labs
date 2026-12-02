const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 3000;

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  user: 'postgres',
  password: process.env.DB_PASSWORD,
  database: 'emergency_waitlist',
});

app.get('/patients', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM PATIENTS ORDER BY patient_id');
    res.json(result.rows);
  } catch (err) {
    console.error('Database error', err.stack);
    res.status(500).send('Server error');
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
