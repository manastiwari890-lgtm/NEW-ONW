const Notification = require('../models/Notification');
const { emitToUser } = require('../sockets');

// Creates a notification for a user and immediately pushes it over the socket
// if that user currently has a connection open. excludeUserId lets us skip
// notifying the person who just performed the action themselves.
async function notifyUser({ userId, excludeUserId, type, message, project, task }) {
  if (excludeUserId && userId.toString() === excludeUserId.toString()) return;

  const notification = await Notification.create({
    user: userId,
    type,
    message,
    project,
    task,
  });

  emitToUser(userId, 'notification:new', notification);
  return notification;
}

module.exports = { notifyUser };
