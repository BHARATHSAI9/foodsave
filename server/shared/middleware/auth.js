const jwt = require('jsonwebtoken');

// checks if the request has a valid jwt token
// attaches user info to req.user if valid
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'please login to continue' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'invalid or expired token, please login again' });
  }
}

// checks if the logged in user has the required role
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'please login to continue' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'you dont have permission to do this' });
    }

    next();
  };
}

module.exports = { authenticate, authorize };
