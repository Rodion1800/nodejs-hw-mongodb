import { registerUserService, loginUserService, refreshSessionService, logoutUserService } from '../services/auth.js';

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

  // Очистити cookie
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
  });

  res.status(204).send(); 
};