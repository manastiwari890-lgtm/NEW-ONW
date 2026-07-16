const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { listNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');

router.use(protect);

router.get('/', listNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);

module.exports = router;
