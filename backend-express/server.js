const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.MYSQLHOST || 'localhost',
  port: Number(process.env.MYSQLPORT) || 3306,
  user: process.env.MYSQLUSER || 'root',
  password: process.env.MYSQLPASSWORD || '',
  database: process.env.MYSQLDATABASE || 'duki_store'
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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Express complementario activo en el puerto ${PORT}`));