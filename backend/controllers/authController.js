import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { sendOtpEmail } from '../utils/email.js';

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const OTP_SELECT_FIELDS =
  '+loginOtpHash +loginOtpExpiresAt +loginOtpAttempts +loginOtpLastSentAt';

const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const clearOtpFields = (user) => {
  user.loginOtpHash = undefined;
  user.loginOtpExpiresAt = undefined;
  user.loginOtpAttempts = 0;
  user.loginOtpLastSentAt = undefined;
};

const issueLoginOtp = async (user) => {
  const otp = generateOtp();

  user.loginOtpHash = await bcrypt.hash(otp, 12);
  user.loginOtpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MS);
  user.loginOtpAttempts = 0;
  user.loginOtpLastSentAt = new Date();
  await user.save({ validateBeforeSave: false });

  const emailResult = await sendOtpEmail(user.email, otp);

  if (!emailResult.delivered) {
    clearOtpFields(user);
    await user.save({ validateBeforeSave: false });
    throw new AppError(
      500,
      'Failed to send OTP email. Please try again later.'
    );
  }
};

const assertResendAllowed = (user) => {
  if (!user.loginOtpLastSentAt && !user.loginOtpHash) {
    throw new AppError(400, 'Please login first to request an OTP');
  }

  if (!user.loginOtpLastSentAt) {
    return;
  }

  const elapsedMs = Date.now() - user.loginOtpLastSentAt.getTime();
  if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
    const remainingSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000);
    throw new AppError(
      429,
      `Please wait ${remainingSeconds} seconds before requesting a new OTP`
    );
  }
};

export const register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError(400, 'Email and password are required');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new AppError(409, 'User with this email already exists');
    }

    const user = await User.create({ email: email.toLowerCase(), password });
    const token = signToken(user);

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError(400, 'Email and password are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      `+password ${OTP_SELECT_FIELDS}`
    );
    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError(401, 'Invalid email or password');
    }

    await issueLoginOtp(user);

    res.status(200).json({
      status: 'success',
      requiresOtp: true,
      message: 'OTP sent to your email',
      email: user.email,
    });
  } catch (err) {
    next(err);
  }
};

export const resendLoginOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new AppError(400, 'Email is required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      OTP_SELECT_FIELDS
    );
    if (!user) {
      throw new AppError(400, 'Please login first to request an OTP');
    }

    assertResendAllowed(user);
    await issueLoginOtp(user);

    res.status(200).json({
      status: 'success',
      requiresOtp: true,
      message: 'OTP sent to your email',
      email: user.email,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyLoginOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      throw new AppError(400, 'Email and OTP are required');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      OTP_SELECT_FIELDS
    );
    if (!user || !user.loginOtpHash || !user.loginOtpExpiresAt) {
      throw new AppError(400, 'Please login again to request a new OTP');
    }

    if ((user.loginOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      clearOtpFields(user);
      await user.save({ validateBeforeSave: false });
      throw new AppError(429, 'Too many incorrect OTP attempts. Please login again.');
    }

    if (user.loginOtpExpiresAt < new Date()) {
      clearOtpFields(user);
      await user.save({ validateBeforeSave: false });
      throw new AppError(400, 'OTP expired. Please login again');
    }

    const isOtpValid = await bcrypt.compare(otp, user.loginOtpHash);
    if (!isOtpValid) {
      user.loginOtpAttempts = (user.loginOtpAttempts || 0) + 1;

      if (user.loginOtpAttempts >= MAX_OTP_ATTEMPTS) {
        clearOtpFields(user);
        await user.save({ validateBeforeSave: false });
        throw new AppError(
          429,
          'Too many incorrect OTP attempts. Please login again.'
        );
      }

      await user.save({ validateBeforeSave: false });
      const remaining = MAX_OTP_ATTEMPTS - user.loginOtpAttempts;
      throw new AppError(
        401,
        `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
      );
    }

    clearOtpFields(user);
    await user.save({ validateBeforeSave: false });

    const token = signToken(user);

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      throw new AppError(404, 'User not found');
    }
    res.status(200).json({
      status: 'success',
      user: { id: user._id, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};
