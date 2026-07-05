/**Middleware de admin**/

module.exports = (req, res, next) => {

  // validar admin
  if (req.user.tipo !== 'admin') {

    return res.status(403).json({
      error: 'Apenas admins podem acessar'
    });

  }

  next();

  
};