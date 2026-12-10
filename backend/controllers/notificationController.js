const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/notifications
const getNotifications = asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT
      n.id,
      n.recipient_id,
      n.actor_id,
      n.type,
      n.post_id,
      n.message,
      n.is_read,
      n.created_at,
      u.username AS actor_username,
      u.full_name AS actor_full_name,
      u.avatar_url AS actor_avatar_url
     FROM notifications n
     JOIN users u ON u.id = n.actor_id
     WHERE n.recipient_id = $1
     ORDER BY n.created_at DESC
     LIMIT 50`,
    [req.user.id]
  );

  const unreadCount = rows.filter((n) => !n.is_read).length;

  res.status(200).json({
    success: true,
    notifications: rows,
    unreadCount,
  });
});

// PUT /api/notifications/:id/read
const markNotificationRead = asyncHandler(async (req, res) => {
  const notificationId = parseInt(req.params.id, 10);

  const { rows } = await db.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE id = $1 AND recipient_id = $2
     RETURNING *`,
    [notificationId, req.user.id]
  );

  if (rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found.',
    });
  }

  res.status(200).json({
    success: true,
    notification: rows[0],
  });
});

// PUT /api/notifications/read-all
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await db.query(
    'UPDATE notifications SET is_read = TRUE WHERE recipient_id = $1 AND is_read = FALSE',
    [req.user.id]
  );

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
