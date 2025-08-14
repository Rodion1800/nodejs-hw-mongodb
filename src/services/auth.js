import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import bcrypt from 'bcryptjs';
import createError from 'http-errors';
import jwt from 'jsonwebtoken';


export const registerUserService = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError(409, 'Email in use');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  return newUser;
};

export const loginUserService = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw createError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw createError(401, 'Invalid email or password');
  }

 
  await Session.deleteMany({ userId: user._id });

  const accessTokenValidUntil = new Date(Date.now() + 15 * 60 * 1000); 
  const refreshTokenValidUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); 

  const payload = { userId: user._id };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
  expiresIn: '15m',
});

const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
  expiresIn: '30d',
});

  await Session.create({
    userId: user._id,
    accessToken,
    refreshToken,
    accessTokenValidUntil,
    refreshTokenValidUntil,
  });

  return { accessToken, refreshToken };
};


export const refreshSessionService = async (refreshToken) => {
  if (!refreshToken) {
    throw createError(401, 'Refresh token missing');
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw createError(401, 'Invalid refresh token');
  }


  const existingSession = await Session.findOne({ refreshToken });
  if (!existingSession) {
    throw createError(401, 'Session not found');
  }

 
  await Session.deleteMany({ userId: payload.userId });

 
  const newAccessToken = jwt.sign({ userId: payload.userId }, process.env.JWT_SECRET, {
    expiresIn: '15m',
  });
  const newRefreshToken = jwt.sign({ userId: payload.userId }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: '30d',
  });

  const accessTokenValidUntil = new Date(Date.now() + 15 * 60 * 1000);
  const refreshTokenValidUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await Session.create({
    userId: payload.userId,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    accessTokenValidUntil,
    refreshTokenValidUntil,
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const logoutUserService = async (refreshToken) => {
  if (!refreshToken) {
    throw createError(401, 'Refresh token missing');
  }

  const session = await Session.findOne({ refreshToken });

  if (!session) {
    throw createError(401, 'Session not found');
  }

  await Session.deleteOne({ _id: session._id });
};