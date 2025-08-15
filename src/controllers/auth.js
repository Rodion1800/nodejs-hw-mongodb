import { registerUserService, loginUserService, refreshSessionService, logoutUserService } from '../services/auth.js';
import jwt from 'jsonwebtoken';
import createError from 'http-errors';
import { User } from '../models/User.js';
import { sendResetEmail } from '../services/emailService.js';

export const registerUser = async (req, res) => {
  const user = await registerUserService(req.body);

  res.status(201).json({
    status: 201,
    message: 'Successfully registered a user!',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const { accessToken, refreshToken } = await loginUserService(email, password);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    status: 200,
    message: 'Successfully logged in an user!',
    data: {
      accessToken,
    },
  });
};


export const refreshSession = async (req, res) => {
  const { refreshToken, accessToken } = await refreshSessionService(req.cookies.refreshToken);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, 
  });

  res.status(200).json({
    status: 200,
    message: 'Successfully refreshed a session!',
    data: {
      accessToken,
    },
  });
};

export const logoutUser = async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  await logoutUserService(refreshToken);

 
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
  });

  res.status(204).send(); 
};

export const sendResetPasswordEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      throw createError(404, 'User not found!');
    }

    const token = jwt.sign({ email }, process.env.JWT_SECRET, {
      expiresIn: '5m',
    });

    const resetLink = `${process.env.APP_DOMAIN}/reset-password?token=${token}`;

    const emailContent = `
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}">${resetLink}</a>
      <p>This link will expire in 5 minutes.</p>
    `;

    try {
      await sendResetEmail({
        to: email,
        subject: 'Reset Password',
        html: emailContent,
      });
    } catch (err) {
      console.error('Email error:', err.message, err.response);;
      throw createError(500, 'Failed to send the email, please try again later.');
    }

    res.status(200).json({
      status: 200,
      message: 'Reset password email has been successfully sent.',
      data: {},
    });
  } catch (error) {
    next(error);
  }
};