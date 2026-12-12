const jwt = require('jsonwebtoken');
const env = require('../config/env');

exports.signToken = (userId) =>
  jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

exports.verifyToken = (token) => jwt.verify(token, env.jwtSecret);
