const bcrypt = require('bcryptjs');
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/jwt');
const { isValidEmail, isValidUsername } = require('../utils/validators');

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { username, full_name, email, password } = req.body;

  if (!username || !full_name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username, full name, email, and password are required.',
    });
  }

  const cleanUsername = username.trim().toLowerCase();
  const cleanEmail = email.trim().toLowerCase();
  const cleanFullName = full_name.trim();

  if (!isValidUsername(cleanUsername)) {
    return res.status(400).json({
      success: false,
      message: 'Username must be 3–30 characters using only letters, numbers, and underscores.',
    });
  }

  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }

  // Check duplicate email or username explicitly
  const duplicateCheck = await db.query(
    'SELECT id, email, username FROM users WHERE LOWER(email) = $1 OR LOWER(username) = $2',
    [cleanEmail, cleanUsername]
  );

  if (duplicateCheck.rows.length > 0) {
    const existing = duplicateCheck.rows[0];
    if (existing.email.toLowerCase() === cleanEmail) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email is already registered.',
      });
    }
    return res.status(409).json({
      success: false,
      message: 'This username is already taken.',
    });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    cleanFullName
  )}&background=2563EB&color=fff&size=256`;

  const { rows } = await db.query(
    `INSERT INTO users (username, full_name, email, password_hash, avatar_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, username, full_name, email, avatar_url, cover_url, bio, location, website, created_at`,
    [cleanUsername, cleanFullName, cleanEmail, passwordHash, defaultAvatar]
  );

  const user = rows[0];
  const token = signToken({ id: user.id, username: user.username });

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: {
      ...user,
      followers_count: 0,
      following_count: 0,
      posts_count: 0,
    },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, identifier, password } = req.body;
  const loginId = (email || identifier || '').trim().toLowerCase();

  if (!loginId || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email (or username) and password are required.',
    });
  }

  const { rows } = await db.query(
    `SELECT u.*,
      (SELECT COUNT(*)::int FROM followers WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*)::int FROM followers WHERE follower_id = u.id) AS following_count,
      (SELECT COUNT(*)::int FROM posts WHERE user_id = u.id) AS posts_count
     FROM users u
     WHERE LOWER(u.email) = $1 OR LOWER(u.username) = $1`,
    [loginId]
  );

  if (rows.length === 0) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Please check your email and password.',
    });
  }

  const userRecord = rows[0];
  const isMatch = await bcrypt.compare(password, userRecord.password_hash);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Please check your email and password.',
    });
  }

  const { password_hash, ...safeUser } = userRecord;
  const token = signToken({ id: safeUser.id, username: safeUser.username });

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: safeUser,
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT u.id, u.username, u.full_name, u.email, u.avatar_url, u.cover_url,
            u.bio, u.location, u.website, u.created_at, u.updated_at,
      (SELECT COUNT(*)::int FROM followers WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*)::int FROM followers WHERE follower_id = u.id) AS following_count,
      (SELECT COUNT(*)::int FROM posts WHERE user_id = u.id) AS posts_count,
      (SELECT COUNT(*)::int FROM notifications WHERE recipient_id = u.id AND is_read = FALSE) AS unread_notifications
     FROM users u
     WHERE u.id = $1`,
    [req.user.id]
  );

  res.status(200).json({
    success: true,
    user: rows[0],
  });
});

module.exports = {
  register,
  login,
  getMe,
};
