/**
 * Route Mappings
 * (sails.config.routes)
 *
 * Your routes tell Sails what to do each time it receives a request.
 *
 * For more information on configuring custom routes, check out:
 * https://sailsjs.com/anatomy/config/routes-js
 */

module.exports.routes = {
  'GET /api/categorias': 'CategoriaController.listar',
  'POST /api/categorias': 'CategoriaController.crear',
  'PUT /api/categorias/:id': 'CategoriaController.actualizar',
  'DELETE /api/categorias/:id': 'CategoriaController.eliminar',

  'GET /api/productos': 'ProductoController.listar',
  'POST /api/productos': 'ProductoController.crear',
  'PUT /api/productos/:id': 'ProductoController.actualizar',
  'DELETE /api/productos/:id': 'ProductoController.eliminar',

  'GET /api/clientes': 'ClienteController.listar',
  'POST /api/clientes': 'ClienteController.crear',
  'PUT /api/clientes/:id': 'ClienteController.actualizar',
  'DELETE /api/clientes/:id': 'ClienteController.eliminar',

  'GET /api/pedidos': 'PedidoController.listar',
  'POST /api/pedidos': 'PedidoController.crear',
  'DELETE /api/pedidos/:id': 'PedidoController.eliminar',

  'GET /api/dashboard': 'PedidoController.dashboard',
  'PUT /api/pedidos/:id': 'PedidoController.actualizar',
'GET /': { view: 'login' },
  'POST /api/auth/login': 'AuthController.login',};
 