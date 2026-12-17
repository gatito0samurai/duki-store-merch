/**
 * PedidoController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  listar: async (req, res) => {
    try {
      const r = await sails.sendNativeQuery('CALL sp_listar_pedidos()');
      return res.json(r.rows[0]);
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  crear: async (req, res) => {
    try {
      const { cliente_id, producto_id, cantidad, calificacion } = req.body;
      if (Number(cantidad) <= 0 || Number(calificacion) < 0 || Number(calificacion) > 20) {
        return res.status(400).json({ error: 'Cantidad o calificación inválida (0-20)' });
      }
      await sails.sendNativeQuery('CALL sp_registrar_pedido($1, $2, $3, $4)', [cliente_id, producto_id, cantidad, calificacion]);
      return res.status(201).json({ mensaje: 'Pedido registrado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  eliminar: async (req, res) => {
    try {
      await sails.sendNativeQuery('CALL sp_eliminar_pedido($1)', [req.params.id]);
      return res.json({ mensaje: 'Pedido eliminado' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  actualizar: async (req, res) => {
    try {
      const { cliente_id, producto_id, cantidad, calificacion } = req.body;
      if (!cliente_id || !producto_id || Number(cantidad) <= 0 || Number(calificacion) < 0 || Number(calificacion) > 20) {
        return res.status(400).json({ error: 'Cantidad (> 0) o calificación (0–20) inválida' });
      }
      await sails.sendNativeQuery(
        'CALL sp_actualizar_pedido($1, $2, $3, $4, $5)',
        [req.params.id, cliente_id, producto_id, cantidad, calificacion]
      );
      return res.json({ mensaje: 'Pedido actualizado' });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  },
  dashboard: async (req, res) => {
    try {
      const k = await sails.sendNativeQuery('CALL sp_dashboard_kpis()');
      const r = await sails.sendNativeQuery('CALL sp_dashboard_resumen()');
      return res.json({ kpis: k.rows[0][0], resumen: r.rows[0] });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  }
  
};

