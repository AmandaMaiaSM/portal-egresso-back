/**Middleware JWT**/

const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {

  try {

    // pegar header (formato padrão: "Bearer <token>")
    const authHeader =
      req.headers.authorization;

    // validar header
    if (!authHeader) {

      return res.status(401).json({
        error: 'Token não enviado'
      });

    }

    // extrair token, aceitando com ou sem o prefixo "Bearer "
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    // verificar token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // salvar usuário
    req.user = decoded;

    next();

  } catch (error) {

    res.status(401).json({
      error: 'Token inválido'
    });

  }


  
};