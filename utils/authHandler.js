const jwt = require('jsonwebtoken');

// Get the Token

const genarateRefreshToken = async (user, secret) => {

  let refreshToken = jwt.sign(
    { data: { email: user?.email, id: user._id, role: user.role } },
    secret,
    {
      expiresIn: '1m',
    }
  );
  return refreshToken;
};
const genarateAccessToken = async (user, secret) => {
  let accessToken = jwt.sign(
    { data: { email: user?.email, id: user._id, role: user.role } },
    secret,
    {
      // expiresIn: new Date(new Date().getTime() + 15 * 60 * 1000),
      expiresIn: '30s',
    }
  );

  return accessToken;
};

const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
}


module.exports = { genarateRefreshToken, genarateAccessToken, verifyToken };