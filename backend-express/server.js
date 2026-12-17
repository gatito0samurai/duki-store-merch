const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'duki_store'
});

app.get('/express/dashboard', async (req, res) => {
  try {
    const [k] = await pool.query('CALL sp_dashboard_kpis()');
    const [r] = await pool.query('CALL sp_dashboard_resumen()');
    res.json({ kpis: k[0][0], resumen: r[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => console.log('Express complementario activo en http://localhost:3001'));