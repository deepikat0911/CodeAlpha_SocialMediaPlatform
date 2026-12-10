const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

const isValidEmail = (email) => typeof email === 'string' && EMAIL_REGEX.test(email.trim());

const isValidUsername = (username) =>
  typeof username === 'string' && USERNAME_REGEX.test(username.trim());

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

module.exports = {
  isValidEmail,
  isValidUsername,
  sanitizeUser,
};
