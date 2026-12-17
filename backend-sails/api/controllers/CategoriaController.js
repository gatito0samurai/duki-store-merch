/**
 * CategoriaController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  listar: async (req, res) => {
    try {
      const r = await sails.sendNativeQuery('CALL sp_listar_categorias()');
      return res.json(r.rows[0]);
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  crear: async (req, res) => {
    try {
      const { nombre, descripcion, imagen } = req.body;
      if (!nombre || !descripcion) return res.status(400).json({ error: 'Campos obligatorios' });
      await sails.sendNativeQuery('CALL sp_registrar_categoria($1, $2, $3)', [nombre.trim(), descripcion.trim(), imagen || 'img/cat1.jpg']);
      return res.status(201).json({ mensaje: 'Categoría registrada' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  actualizar: async (req, res) => {
    try {
      const { nombre, descripcion, imagen, estado } = req.body;
      await sails.sendNativeQuery('CALL sp_actualizar_categoria($1, $2, $3, $4, $5)', [req.params.id, nombre, descripcion, imagen || 'img/cat1.jpg', estado || 'ACTIVO']);
      return res.json({ mensaje: 'Categoría actualizada' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  },
  eliminar: async (req, res) => {
    try {
      await sails.sendNativeQuery('CALL sp_eliminar_categoria($1)', [req.params.id]);
      return res.json({ mensaje: 'Categoría eliminada' });
    } catch (e) { return res.status(500).json({ error: e.message }); }
  }
};
