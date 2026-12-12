const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { buildFileUrl } = require('../middleware/uploadMiddleware');
const { createNotification } = require('../services/notificationService');

const BASE_POST_SELECT = `
  SELECT
    p.id,
    p.user_id,
    p.caption,
    p.image_url,
    p.created_at,
    p.updated_at,
    u.username,
    u.full_name,
    u.avatar_url,
    (SELECT COUNT(*)::int FROM likes WHERE post_id = p.id) AS likes_count,
    (SELECT COUNT(*)::int FROM comments WHERE post_id = p.id) AS comments_count,
    EXISTS(
      SELECT 1 FROM likes WHERE post_id = p.id AND user_id = $1
    ) AS is_liked
  FROM posts p
  JOIN users u ON u.id = p.user_id
`;

// GET /api/posts
const getPosts = asyncHandler(async (req, res) => {
  const currentUserId = req.user ? req.user.id : 0;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const offset = (page - 1) * limit;
  const feedType = req.query.feed || 'all'; // 'all' | 'following' | 'explore'
  const filterUserId = req.query.userId ? parseInt(req.query.userId, 10) : null;

  let whereClause = '';
  const params = [currentUserId];

  if (filterUserId) {
    params.push(filterUserId);
    whereClause = `WHERE p.user_id = $${params.length}`;
  } else if (feedType === 'following' && currentUserId > 0) {
    whereClause = `WHERE p.user_id = $1 OR p.user_id IN (
      SELECT following_id FROM followers WHERE follower_id = $1
    )`;
  }

  const countQuery = `SELECT COUNT(*)::int AS total FROM posts p ${whereClause}`;
  const countRes = await db.query(countQuery, whereClause ? params : []);
  const total = countRes.rows[0].total;

  params.push(limit, offset);
  const dataQuery = `
    ${BASE_POST_SELECT}
    ${whereClause}
    ORDER BY p.created_at DESC
    LIMIT $${params.length - 1} OFFSET $${params.length}
  `;

  const { rows } = await db.query(dataQuery, params);

  res.status(200).json({
    success: true,
    posts: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: offset + rows.length < total,
    },
  });
});

// GET /api/posts/:id
const getPostById = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  if (Number.isNaN(postId)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID.' });
  }

  const currentUserId = req.user ? req.user.id : 0;
  const { rows } = await db.query(
    `${BASE_POST_SELECT} WHERE p.id = $2`,
    [currentUserId, postId]
  );

  if (rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Post not found.',
    });
  }

  res.status(200).json({
    success: true,
    post: rows[0],
  });
});

// POST /api/posts
const createPost = asyncHandler(async (req, res) => {
  const caption = (req.body.caption || '').trim();
  let imageUrl = (req.body.image_url || '').trim();

  if (req.file) {
    imageUrl = buildFileUrl(req, req.file.filename);
  }

  if (!caption && !imageUrl) {
    return res.status(400).json({
      success: false,
      message: 'A post must contain either a caption or an image.',
    });
  }

  const insertRes = await db.query(
    `INSERT INTO posts (user_id, caption, image_url)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [req.user.id, caption, imageUrl]
  );

  const newPostId = insertRes.rows[0].id;
  const { rows } = await db.query(
    `${BASE_POST_SELECT} WHERE p.id = $2`,
    [req.user.id, newPostId]
  );

  res.status(201).json({
    success: true,
    message: 'Post published successfully.',
    post: rows[0],
  });
});

// PUT /api/posts/:id
const updatePost = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const existingRes = await db.query('SELECT * FROM posts WHERE id = $1', [postId]);

  if (existingRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  const existing = existingRes.rows[0];
  if (existing.user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to edit this post.',
    });
  }

  const nextCaption =
    req.body.caption !== undefined ? req.body.caption.trim() : existing.caption;
  let nextImageUrl =
    req.body.image_url !== undefined ? req.body.image_url.trim() : existing.image_url;

  if (req.file) {
    nextImageUrl = buildFileUrl(req, req.file.filename);
  }

  if (!nextCaption && !nextImageUrl) {
    return res.status(400).json({
      success: false,
      message: 'Post cannot be completely empty.',
    });
  }

  await db.query(
    'UPDATE posts SET caption = $1, image_url = $2 WHERE id = $3',
    [nextCaption, nextImageUrl, postId]
  );

  const { rows } = await db.query(
    `${BASE_POST_SELECT} WHERE p.id = $2`,
    [req.user.id, postId]
  );

  res.status(200).json({
    success: true,
    message: 'Post updated successfully.',
    post: rows[0],
  });
});

// DELETE /api/posts/:id
const deletePost = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const existingRes = await db.query('SELECT user_id FROM posts WHERE id = $1', [postId]);

  if (existingRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  if (existingRes.rows[0].user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You are not authorized to delete this post.',
    });
  }

  await db.query('DELETE FROM posts WHERE id = $1', [postId]);

  res.status(200).json({
    success: true,
    message: 'Post deleted.',
  });
});

// POST /api/posts/:id/like
const likePost = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const postRes = await db.query('SELECT id, user_id FROM posts WHERE id = $1', [postId]);

  if (postRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  await db.query(
    `INSERT INTO likes (user_id, post_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, post_id) DO NOTHING`,
    [req.user.id, postId]
  );

  await createNotification({
    recipientId: postRes.rows[0].user_id,
    actorId: req.user.id,
    type: 'like',
    postId,
    message: `${req.user.full_name} liked your post.`,
  });

  const countRes = await db.query(
    'SELECT COUNT(*)::int AS likes_count FROM likes WHERE post_id = $1',
    [postId]
  );

  res.status(200).json({
    success: true,
    is_liked: true,
    likes_count: countRes.rows[0].likes_count,
  });
});

// DELETE /api/posts/:id/like
const unlikePost = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const postRes = await db.query('SELECT id FROM posts WHERE id = $1', [postId]);

  if (postRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  await db.query(
    'DELETE FROM likes WHERE user_id = $1 AND post_id = $2',
    [req.user.id, postId]
  );

  const countRes = await db.query(
    'SELECT COUNT(*)::int AS likes_count FROM likes WHERE post_id = $1',
    [postId]
  );

  res.status(200).json({
    success: true,
    is_liked: false,
    likes_count: countRes.rows[0].likes_count,
  });
});

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
};
