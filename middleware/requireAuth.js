const jwt = require("jsonwebtoken");
const User = require("../models/user");

const invalidSession = { success: false, message: "Please sign in again." };

async function requireAuth(req, res, next) {
  const token = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json(invalidSession);

  let subject;
  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    subject = claims.sub;
  } catch {
    return res.status(401).json(invalidSession);
  }

  try {
    if (!subject || !(await User.exists({ _id: subject }))) {
      return res.status(401).json(invalidSession);
    }
    req.userId = subject;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = requireAuth;
