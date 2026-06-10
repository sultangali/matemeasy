import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendMail } from '../utils/mailer.js';

/** Create an in-app notification (and optionally email). */
export async function notify(userId, { type, title, body, link, meta, email = false }) {
  const n = await Notification.create({ userId, type, title, body, link, meta });
  if (email) {
    const user = await User.findById(userId);
    if (user) await sendMail({ to: user.email, subject: title, text: body });
  }
  return n;
}

/** Notify all parents of a student (email + in-app). */
export async function notifyParents(studentId, payload) {
  const parents = await User.find({ parentOf: studentId });
  await Promise.all(parents.map((p) => notify(p._id, { ...payload, email: true })));
}
