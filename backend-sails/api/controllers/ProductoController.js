/**
 * ProductoController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  listar: async (req, res) => {
    try {
      const r = await sails.sendNativeQuery('CALL sp_listar_productos()');
      return res.json(r.rows[0]);
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  crear: async (req, res) => {
    try {
      const { categoria_id, nombre, talla, precio, stock } = req.body;
      if (!categoria_id || !nombre || !talla || Number(precio) <= 0 || Number(stock) < 0) {
        return res.status(400).json({ error: 'Datos inválidos' });
      }
      await sails.sendNativeQuery('CALL sp_registrar_producto($1, $2, $3, $4, $5)', [categoria_id, nombre.trim(), talla, precio, stock]);
      return res.status(201).json({ mensaje: 'Producto registrado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  actualizar: async (req, res) => {
    try {
      const { categoria_id, nombre, talla, precio, stock } = req.body;
      await sails.sendNativeQuery('CALL sp_actualizar_producto($1, $2, $3, $4, $5, $6)', [req.params.id, categoria_id, nombre, talla, precio, stock]);
      return res.json({ mensaje: 'Producto actualizado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  eliminar: async (req, res) => {
    try {
      await sails.sendNativeQuery('CALL sp_eliminar_producto($1)', [req.params.id]);
      return res.json({ mensaje: 'Producto eliminado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  }
};
