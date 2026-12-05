import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/user.js';
import { signToken } from '../middleware/auth-middleware.js';
import { sendOtpEmail, sendVerificationEmail } from '../services/mailer.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function publicUser(user) {
  return { id: user._id, username: user.username, email: user.email, emailVerified: Boolean(user.emailVerified) };
}

async function issueVerification(user) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  user.verifyTokenHash = sha256(rawToken);
  user.verifyTokenExpires = new Date(Date.now() + VERIFY_TTL_MS);
  await user.save();
  await sendVerificationEmail(user.email, rawToken);
}

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'Email is already registered' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hash, emailVerified: false });
    try {
      await issueVerification(user);
    } catch (err) {
      console.error('Could not issue verification email:', err.message);
    }
    res.status(201).json({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) { next(err); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' });
    res.json({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) { next(err); }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: publicUser(user) });
  } catch (err) { next(err); }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Current password and new password are required' });
    if (newPassword.length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (err) { next(err); }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: 'Email is required' });
    const generic = { message: 'If an account exists for this email, a password reset code has been sent.' };
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.json(generic);
    const otp = String(crypto.randomInt(100000, 1000000));
    user.resetOtpHash = sha256(otp);
    user.resetOtpExpires = new Date(Date.now() + OTP_TTL_MS);
    user.resetOtpAttempts = 0;
    await user.save();
    await sendOtpEmail(user.email, otp);
    res.json(generic);
  } catch (err) { next(err); }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: 'Email, code and new password are required' });
    if (String(newPassword).length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.resetOtpHash || !user.resetOtpExpires)
      return res.status(400).json({ message: 'No reset code was requested for this email. Please request a new code.' });
    if (user.resetOtpAttempts >= OTP_MAX_ATTEMPTS) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ message: 'Too many incorrect attempts. Please request a new code.' });
    }
    if (new Date(user.resetOtpExpires).getTime() < Date.now()) {
      user.resetOtpHash = null;
      user.resetOtpExpires = null;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ message: 'This code has expired. Please request a new code.' });
    }
    if (sha256(String(otp).trim()) !== user.resetOtpHash) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      return res.status(400).json({ message: 'Incorrect code. Please check the code and try again.' });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    user.resetOtpAttempts = 0;
    await user.save();
    res.json({ message: 'Password has been reset. You can now log in with your new password.' });
  } catch (err) { next(err); }
}

export async function sendVerification(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.emailVerified) return res.json({ message: 'Your email is already verified.', emailVerified: true });
    await issueVerification(user);
    res.json({ message: 'Verification email sent. Please check your inbox.' });
  } catch (err) { next(err); }
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.body || {};
    if (!token) return res.status(400).json({ message: 'Verification token is missing.' });
    const user = await User.findOne({ verifyTokenHash: sha256(String(token).trim()) });
    if (!user) return res.status(400).json({ message: 'This verification link is invalid. Please request a new one.' });
    if (!user.verifyTokenExpires || new Date(user.verifyTokenExpires).getTime() < Date.now()) {
      user.verifyTokenHash = null;
      user.verifyTokenExpires = null;
      await user.save();
      return res.status(400).json({ message: 'This verification link has expired. Please request a new one.' });
    }
    user.emailVerified = true;
    user.verifyTokenHash = null;
    user.verifyTokenExpires = null;
    await user.save();
    res.json({ message: 'Email verified successfully.', emailVerified: true });
  } catch (err) { next(err); }
}
