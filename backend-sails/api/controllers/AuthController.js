const bcrypt = require('bcryptjs');

module.exports = {
  login: async (req, res) => {
    try {
      const usuario = String(req.body.usuario || '').trim();
      const password = String(req.body.password || '');

      if (!usuario || !password) {
        return res.status(400).json({ error: 'Ingresa usuario y contraseña.' });
      }

      const raw = await sails.sendNativeQuery(
        'CALL sp_obtener_usuario_login($1)',
        [usuario]
      );

      const filas = Array.isArray(raw.rows) && Array.isArray(raw.rows[0])
        ? raw.rows[0]
        : (raw.rows || []);

      const user = filas[0];
      if (!user || !user.password_hash) {
        return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
      }

      const esHashBcrypt = /^\$2[aby]\$\d{2}\$/.test(user.password_hash);
      const coincide = esHashBcrypt
        ? await bcrypt.compare(password, user.password_hash)
        : password === user.password_hash;

      if (!coincide) {
        return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
      }

      return res.json({
        mensaje: `Bienvenido, ${user.nombre}`,
        usuario: {
          id: user.id,
          usuario: user.usuario,
          nombre: user.nombre,
          rol: user.rol
        }
      });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }
};