import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';
import { repos } from '../storage/repository.js';
import { isValidId } from './validate.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    if (!decoded?.id || !isValidId(String(decoded.id))) {
      return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }

    const user = await repos.users.findById(String(decoded.id));
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }

    const { password: _removed, ...safeUser } = user;
    req.user = safeUser;
    req.userId = String(user._id);
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized: Please log in again' });
  }
}

export function signToken(userId) {
  return jwt.sign({ id: String(userId) }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}
