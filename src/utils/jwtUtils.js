import jwt from 'jsonwebtoken';
import envConfig from '../config/envConfig.js';

export const generateToken = (id) => {
  return jwt.sign({ id }, envConfig.JWT_SECRET, {
    expiresIn: envConfig.JWT_EXPIRE,
  });
};
