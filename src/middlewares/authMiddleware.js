import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import envConfig from '../config/envConfig.js';

export const protect = async (req, res, next) => {
  try {
    let token;
    const fallbackDemoId = '69fdabbcf923adec7bd512ad';
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, envConfig.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        return next();
      } catch (error) {
        console.error(error);
        return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
      }
    }

    // Demo bypass for hackathon mode: allow client-provided user id.
    const demoUserId =
      req.headers['x-demo-user-id'] ||
      req.params.userId ||
      req.body.userId ||
      req.query.userId ||
      fallbackDemoId;

    if (demoUserId) {
      try {
        const demoUser = await User.findById(demoUserId) || await User.findOne().select('-password');
        if (demoUser) {
          req.user = demoUser;
          return next();
        }
      } catch (dbError) {
        console.warn('Demo user lookup failed, using fallback:', dbError.message);
      }
      req.user = { _id: demoUserId, name: 'Demo User' };
      return next();
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ success: false, message: 'Authentication error' });
  }
};
