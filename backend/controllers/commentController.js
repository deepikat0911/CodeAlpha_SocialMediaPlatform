const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

// GET /api/posts/:id/comments
const getCommentsByPost = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const { rows } = await db.query(
    `SELECT
      c.id,
      c.user_id,
      c.post_id,
      c.content,
      c.created_at,
      c.updated_at,
      u.username,
      u.full_name,
      u.avatar_url
     FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC`,
    [postId]
  );

  res.status(200).json({
    success: true,
    comments: rows,
  });
});

// POST /api/posts/:id/comments
const addComment = asyncHandler(async (req, res) => {
  const postId = parseInt(req.params.id, 10);
  const content = (req.body.content || '').trim();

  if (!content) {
    return res.status(400).json({
      success: false,
      message: 'Comment content cannot be empty.',
    });
  }

  const postRes = await db.query('SELECT id, user_id FROM posts WHERE id = $1', [postId]);
  if (postRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Post not found.' });
  }

  const insertRes = await db.query(
    `INSERT INTO comments (user_id, post_id, content)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [req.user.id, postId, content]
  );

  const preview = content.length > 60 ? `${content.slice(0, 60)}...` : content;
  await createNotification({
    recipientId: postRes.rows[0].user_id,
    actorId: req.user.id,
    type: 'comment',
    postId,
    message: `${req.user.full_name} commented: "${preview}"`,
  });

  const { rows } = await db.query(
    `SELECT c.id, c.user_id, c.post_id, c.content, c.created_at, c.updated_at,
            u.username, u.full_name, u.avatar_url
     FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.id = $1`,
    [insertRes.rows[0].id]
  );

  res.status(201).json({
    success: true,
    message: 'Comment added.',
    comment: rows[0],
  });
});

// PUT /api/comments/:id
const updateComment = asyncHandler(async (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const content = (req.body.content || '').trim();

  if (!content) {
    return res.status(400).json({
      success: false,
      message: 'Comment content cannot be empty.',
    });
  }

  const existingRes = await db.query('SELECT * FROM comments WHERE id = $1', [commentId]);
  if (existingRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }

  if (existingRes.rows[0].user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only edit your own comments.',
    });
  }

  await db.query('UPDATE comments SET content = $1 WHERE id = $2', [content, commentId]);

  const { rows } = await db.query(
    `SELECT c.id, c.user_id, c.post_id, c.content, c.created_at, c.updated_at,
            u.username, u.full_name, u.avatar_url
     FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.id = $1`,
    [commentId]
  );

  res.status(200).json({
    success: true,
    message: 'Comment updated.',
    comment: rows[0],
  });
});

// DELETE /api/comments/:id
const deleteComment = asyncHandler(async (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const existingRes = await db.query('SELECT user_id FROM comments WHERE id = $1', [commentId]);

  if (existingRes.rows.length === 0) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }

  if (existingRes.rows[0].user_id !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own comments.',
    });
  }

  await db.query('DELETE FROM comments WHERE id = $1', [commentId]);

  res.status(200).json({
    success: true,
    message: 'Comment deleted.',
  });
});

module.exports = {
  getCommentsByPost,
  addComment,
  updateComment,
  deleteComment,
};
