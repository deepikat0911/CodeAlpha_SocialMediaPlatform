const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserProfile,
  updateProfile,
  updatePassword,
  deleteAccount,
  getFollowers,
  getFollowing,
  followUser,
  unfollowUser,
} = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', optionalAuth, getUsers);

router.put(
  '/profile',
  protect,
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'cover_image', maxCount: 1 },
  ]),
  updateProfile
);

router.put('/password', protect, updatePassword);
router.delete('/account', protect, deleteAccount);

router.get('/:id', optionalAuth, getUserProfile);
router.get('/:id/followers', optionalAuth, getFollowers);
router.get('/:id/following', optionalAuth, getFollowing);
router.post('/:id/follow', protect, followUser);
router.delete('/:id/follow', protect, unfollowUser);

module.exports = router;
