const bcrypt = require('bcryptjs');

const ROUNDS = 10;

const hashPassword = async (plain) => {
  const salt = await bcrypt.genSalt(ROUNDS);
  return bcrypt.hash(plain, salt);
}

const comparePassword = async (plain, hash) =>{
  return bcrypt.compare(plain, hash);
}

const hashToken = async (token) => {
  const salt = await bcrypt.genSalt(ROUNDS);
  return bcrypt.hash(token, salt);
}

const compareToken = async (token, hash) => {
  if (!token || !hash) return false;
  return bcrypt.compare(token, hash);
}

module.exports = { hashPassword, comparePassword, hashToken, compareToken };