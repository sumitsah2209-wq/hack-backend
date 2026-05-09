import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import { generateToken } from '../utils/jwtUtils.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) return errorResponse(res, 'User already exists', 400);
    
    const user = await User.create({ name, email, password });
    
    await Wallet.create({ user: user._id, balance: 50000 }); 
    
    successResponse(res, {
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    }, 'User registered successfully', 201);
  } catch (error) {
    errorResponse(res, error.message);
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      successResponse(res, {
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      });
    } else {
      errorResponse(res, 'Invalid email or password', 401);
    }
  } catch (error) {
    errorResponse(res, error.message);
  }
};
