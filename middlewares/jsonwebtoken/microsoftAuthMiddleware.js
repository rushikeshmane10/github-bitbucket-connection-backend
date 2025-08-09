const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../../config/jwtTokenKey");

const microsoftAuthMiddleware = (req, res, next) => {
  const token = req.cookies.microsoftAuthToken;
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Authentication failed" });
  }
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res
        .status(403)
        .json({ success: false, message: "Invalid token" });
    }
    req.user = decoded; 
    next(); 
  });
};

module.exports = microsoftAuthMiddleware;