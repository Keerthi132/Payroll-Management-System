// require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));


const pool = new Pool({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'password',
  database: 'payroll_db',
});
console.log("Password Type:", typeof process.env.DB_PASSWORD);

// Routes
app.post('/api/employees', async (req, res) => {
  const { name, department, join_date } = req.body;
  try {
    await pool.query(
      'INSERT INTO employees (name, department, join_date) VALUES ($1, $2, $3)',
      [name, department, join_date]
    );
    res.status(201).send('Employee added');
    
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

app.post('/api/salary', async (req, res) => {
  const { emp_id, base_salary, bonus, deductions, pay_date } = req.body;
  const net_salary = base_salary + bonus - deductions;
  try {
    await pool.query(
      'INSERT INTO salary (emp_id, base_salary, bonus, deductions, net_salary, pay_date) VALUES ($1, $2, $3, $4, $5, $6)',
      [emp_id, base_salary, bonus, deductions, net_salary, pay_date]
    );
    res.status(201).send('Salary record added');
    
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

app.post('/api/leave', async (req, res) => {
  const { emp_id, leave_type, leave_days, leave_date } = req.body;
  try {
    await pool.query(
      'INSERT INTO leave (emp_id, leave_type, leave_days, leave_date) VALUES ($1, $2, $3, $4)',
      [emp_id, leave_type, leave_days, leave_date]
    );
    res.status(201).send('Leave record added');
     
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

// GET all employees
app.get('/api/employees/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM employees ORDER BY emp_id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

// GET all salaries
app.get('/api/salary/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM salary ORDER BY salary_id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

// GET all leaves
app.get('/api/leave/all', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM leave ORDER BY leave_id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

console.log(typeof process.env.DB_PASSWORD); // Should output: 'string'

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

module.exports = pool;