const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/search?q=
const searchAll = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const currentUserId = req.user ? req.user.id : 0;

  if (!q) {
    return res.status(200).json({
      success: true,
      query: '',
      users: [],
      posts: [],
    });
  }

  const pattern = `%${q}%`;

  const [usersRes, postsRes] = await Promise.all([
    db.query(
      `SELECT u.id, u.username, u.full_name, u.avatar_url, u.bio, u.location,
        (SELECT COUNT(*)::int FROM followers WHERE following_id = u.id) AS followers_count,
        EXISTS(
          SELECT 1 FROM followers WHERE follower_id = $2 AND following_id = u.id
        ) AS is_following
       FROM users u
       WHERE u.username ILIKE $1 OR u.full_name ILIKE $1 OR u.bio ILIKE $1
       ORDER BY followers_count DESC, u.username ASC
       LIMIT 20`,
      [pattern, currentUserId]
    ),
    db.query(
      `SELECT
        p.id, p.user_id, p.caption, p.image_url, p.created_at, p.updated_at,
        u.username, u.full_name, u.avatar_url,
        (SELECT COUNT(*)::int FROM likes WHERE post_id = p.id) AS likes_count,
        (SELECT COUNT(*)::int FROM comments WHERE post_id = p.id) AS comments_count,
        EXISTS(
          SELECT 1 FROM likes WHERE post_id = p.id AND user_id = $2
        ) AS is_liked
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.caption ILIKE $1
       ORDER BY p.created_at DESC
       LIMIT 20`,
      [pattern, currentUserId]
    ),
  ]);

  res.status(200).json({
    success: true,
    query: q,
    users: usersRes.rows,
    posts: postsRes.rows,
  });
});

module.exports = {
  searchAll,
};
