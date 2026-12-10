const bcrypt = require('bcryptjs');
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { isValidUsername } = require('../utils/validators');
const { buildFileUrl } = require('../middleware/uploadMiddleware');
const { createNotification } = require('../services/notificationService');

// Helper to resolve either numeric id or username
const resolveUserId = async (idOrUsername) => {
  if (/^\d+$/.test(String(idOrUsername))) {
    return Number(idOrUsername);
  }
  const { rows } = await db.query(
    'SELECT id FROM users WHERE LOWER(username) = $1',
    [String(idOrUsername).toLowerCase()]
  );
  return rows.length > 0 ? rows[0].id : null;
};

// GET /api/users
const getUsers = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
  const currentUserId = req.user ? req.user.id : 0;
  const excludeSelf = req.query.excludeSelf === 'true' && currentUserId > 0;

  const { rows } = await db.query(
    `SELECT u.id, u.username, u.full_name, u.avatar_url, u.cover_url, u.bio, u.location, u.created_at,
      (SELECT COUNT(*)::int FROM followers WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*)::int FROM followers WHERE follower_id = u.id) AS following_count,
      (SELECT COUNT(*)::int FROM posts WHERE user_id = u.id) AS posts_count,
      EXISTS(
        SELECT 1 FROM followers WHERE follower_id = $1 AND following_id = u.id
      ) AS is_following
     FROM users u
     WHERE ($2::boolean = FALSE OR u.id <> $1)
     ORDER BY followers_count DESC, u.created_at DESC
     LIMIT $3`,
    [currentUserId, excludeSelf, limit]
  );

  res.status(200).json({
    success: true,
    users: rows,
  });
});

// GET /api/users/:id
const getUserProfile = asyncHandler(async (req, res) => {
  const targetId = await resolveUserId(req.params.id);
  if (!targetId) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
    });
  }

  const currentUserId = req.user ? req.user.id : 0;

  const { rows } = await db.query(
    `SELECT u.id, u.username, u.full_name, u.email, u.avatar_url, u.cover_url,
            u.bio, u.location, u.website, u.created_at,
      (SELECT COUNT(*)::int FROM followers WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*)::int FROM followers WHERE follower_id = u.id) AS following_count,
      (SELECT COUNT(*)::int FROM posts WHERE user_id = u.id) AS posts_count,
      EXISTS(
        SELECT 1 FROM followers WHERE follower_id = $2 AND following_id = u.id
      ) AS is_following
     FROM users u
     WHERE u.id = $1`,
    [targetId, currentUserId]
  );

  if (rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'User not found.',
    });
  }

  const profile = rows[0];
  // Only expose email on own profile
  if (currentUserId !== profile.id) {
    delete profile.email;
  }

  res.status(200).json({
    success: true,
    user: profile,
  });
});

// PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { full_name, username, bio, location, website, avatar_url, cover_url } = req.body;

  const existingRes = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  const existing = existingRes.rows[0];

  const nextFullName =
    full_name !== undefined ? full_name.trim() : existing.full_name;
  const nextUsername =
    username !== undefined ? username.trim().toLowerCase() : existing.username;

  if (!nextFullName) {
    return res.status(400).json({
      success: false,
      message: 'Full name cannot be empty.',
    });
  }

  if (!isValidUsername(nextUsername)) {
    return res.status(400).json({
      success: false,
      message: 'Username must be 3–30 characters (letters, numbers, underscores).',
    });
  }

  if (nextUsername !== existing.username) {
    const taken = await db.query(
      'SELECT id FROM users WHERE LOWER(username) = $1 AND id <> $2',
      [nextUsername, userId]
    );
    if (taken.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Username is already taken by another user.',
      });
    }
  }

  let nextAvatarUrl = avatar_url !== undefined ? avatar_url.trim() : existing.avatar_url;
  let nextCoverUrl = cover_url !== undefined ? cover_url.trim() : existing.cover_url;

  if (req.files && req.files.avatar && req.files.avatar[0]) {
    nextAvatarUrl = buildFileUrl(req, req.files.avatar[0].filename);
  }
  if (req.files && req.files.cover_image && req.files.cover_image[0]) {
    nextCoverUrl = buildFileUrl(req, req.files.cover_image[0].filename);
  }

  const nextBio = bio !== undefined ? bio.trim().slice(0, 300) : existing.bio;
  const nextLocation = location !== undefined ? location.trim().slice(0, 100) : existing.location;
  const nextWebsite = website !== undefined ? website.trim().slice(0, 255) : existing.website;

  const { rows } = await db.query(
    `UPDATE users
     SET full_name = $1,
         username = $2,
         bio = $3,
         location = $4,
         website = $5,
         avatar_url = $6,
         cover_url = $7
     WHERE id = $8
     RETURNING id, username, full_name, email, avatar_url, cover_url, bio, location, website, created_at, updated_at`,
    [
      nextFullName,
      nextUsername,
      nextBio,
      nextLocation,
      nextWebsite,
      nextAvatarUrl,
      nextCoverUrl,
      userId,
    ]
  );

  const counts = await db.query(
    `SELECT
      (SELECT COUNT(*)::int FROM followers WHERE following_id = $1) AS followers_count,
      (SELECT COUNT(*)::int FROM followers WHERE follower_id = $1) AS following_count,
      (SELECT COUNT(*)::int FROM posts WHERE user_id = $1) AS posts_count`,
    [userId]
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: {
      ...rows[0],
      ...counts.rows[0],
    },
  });
});

// PUT /api/users/password
const updatePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) {
    return res.status(400).json({
      success: false,
      message: 'Current password and new password are required.',
    });
  }
  if (new_password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 6 characters long.',
    });
  }

  const { rows } = await db.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  const valid = await bcrypt.compare(current_password, rows[0].password_hash);
  if (!valid) {
    return res.status(401).json({
      success: false,
      message: 'Current password is incorrect.',
    });
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(new_password, salt);
  await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

// DELETE /api/users/account
const deleteAccount = asyncHandler(async (req, res) => {
  await db.query('DELETE FROM users WHERE id = $1', [req.user.id]);
  res.status(200).json({
    success: true,
    message: 'Your account has been permanently deleted.',
  });
});

// GET /api/users/:id/followers
const getFollowers = asyncHandler(async (req, res) => {
  const targetId = await resolveUserId(req.params.id);
  if (!targetId) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  const currentUserId = req.user ? req.user.id : 0;

  const { rows } = await db.query(
    `SELECT u.id, u.username, u.full_name, u.avatar_url, u.bio,
      EXISTS(
        SELECT 1 FROM followers WHERE follower_id = $2 AND following_id = u.id
      ) AS is_following
     FROM followers f
     JOIN users u ON u.id = f.follower_id
     WHERE f.following_id = $1
     ORDER BY f.created_at DESC`,
    [targetId, currentUserId]
  );

  res.status(200).json({
    success: true,
    followers: rows,
  });
});

// GET /api/users/:id/following
const getFollowing = asyncHandler(async (req, res) => {
  const targetId = await resolveUserId(req.params.id);
  if (!targetId) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  const currentUserId = req.user ? req.user.id : 0;

  const { rows } = await db.query(
    `SELECT u.id, u.username, u.full_name, u.avatar_url, u.bio,
      EXISTS(
        SELECT 1 FROM followers WHERE follower_id = $2 AND following_id = u.id
      ) AS is_following
     FROM followers f
     JOIN users u ON u.id = f.following_id
     WHERE f.follower_id = $1
     ORDER BY f.created_at DESC`,
    [targetId, currentUserId]
  );

  res.status(200).json({
    success: true,
    following: rows,
  });
});

// POST /api/users/:id/follow
const followUser = asyncHandler(async (req, res) => {
  const targetId = await resolveUserId(req.params.id);
  const followerId = req.user.id;

  if (!targetId) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (targetId === followerId) {
    return res.status(400).json({
      success: false,
      message: 'You cannot follow yourself.',
    });
  }

  await db.query(
    `INSERT INTO followers (follower_id, following_id)
     VALUES ($1, $2)
     ON CONFLICT (follower_id, following_id) DO NOTHING`,
    [followerId, targetId]
  );

  await createNotification({
    recipientId: targetId,
    actorId: followerId,
    type: 'follow',
    message: `${req.user.full_name} started following you.`,
  });

  const { rows } = await db.query(
    'SELECT COUNT(*)::int AS followers_count FROM followers WHERE following_id = $1',
    [targetId]
  );

  res.status(200).json({
    success: true,
    message: 'User followed.',
    is_following: true,
    followers_count: rows[0].followers_count,
  });
});

// DELETE /api/users/:id/follow
const unfollowUser = asyncHandler(async (req, res) => {
  const targetId = await resolveUserId(req.params.id);
  const followerId = req.user.id;

  if (!targetId) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  await db.query(
    'DELETE FROM followers WHERE follower_id = $1 AND following_id = $2',
    [followerId, targetId]
  );

  const { rows } = await db.query(
    'SELECT COUNT(*)::int AS followers_count FROM followers WHERE following_id = $1',
    [targetId]
  );

  res.status(200).json({
    success: true,
    message: 'User unfollowed.',
    is_following: false,
    followers_count: rows[0].followers_count,
  });
});

module.exports = {
  getUsers,
  getUserProfile,
  updateProfile,
  updatePassword,
  deleteAccount,
  getFollowers,
  getFollowing,
  followUser,
  unfollowUser,
};
