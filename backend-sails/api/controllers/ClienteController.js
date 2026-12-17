/**
 * ClienteController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  listar: async (req, res) => {
    try {
      const r = await sails.sendNativeQuery('CALL sp_listar_clientes()');
      return res.json(r.rows[0]);
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  crear: async (req, res) => {
    try {
      const { dni, nombres, apellidos, correo, telefono } = req.body;
      if (!/^\d{8}$/.test(dni || '')) return res.status(400).json({ error: 'El DNI debe tener 8 dígitos' });
      if (!nombres || !apellidos || !correo) return res.status(400).json({ error: 'Campos obligatorios' });
      await sails.sendNativeQuery('CALL sp_registrar_cliente($1, $2, $3, $4, $5)', [dni, nombres.trim(), apellidos.trim(), correo.trim(), telefono || '']);
      return res.status(201).json({ mensaje: 'Cliente registrado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  actualizar: async (req, res) => {
    try {
      const { dni, nombres, apellidos, correo, telefono } = req.body;
      await sails.sendNativeQuery('CALL sp_actualizar_cliente($1, $2, $3, $4, $5, $6)', [req.params.id, dni, nombres, apellidos, correo, telefono || '']);
      return res.json({ mensaje: 'Cliente actualizado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  eliminar: async (req, res) => {
    try {
      await sails.sendNativeQuery('CALL sp_eliminar_cliente($1)', [req.params.id]);
      return res.json({ mensaje: 'Cliente eliminado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  }
};
