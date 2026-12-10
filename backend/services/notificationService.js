const db = require('../config/db');

const createNotification = async ({ recipientId, actorId, type, postId = null, message }) => {
  // Never notify yourself
  if (!recipientId || !actorId || Number(recipientId) === Number(actorId)) {
    return null;
  }

  // Avoid duplicate unread notifications for identical like/follow actions
  if (type === 'like' || type === 'follow') {
    const existing = await db.query(
      `SELECT id FROM notifications
       WHERE recipient_id = $1 AND actor_id = $2 AND type = $3
         AND COALESCE(post_id, 0) = COALESCE($4, 0)
         AND created_at > NOW() - INTERVAL '24 hours'`,
      [recipientId, actorId, type, postId]
    );
    if (existing.rows.length > 0) {
      return existing.rows[0];
    }
  }

  const { rows } = await db.query(
    `INSERT INTO notifications (recipient_id, actor_id, type, post_id, message)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [recipientId, actorId, type, postId, message]
  );

  return rows[0];
};

module.exports = {
  createNotification,
};
