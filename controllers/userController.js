const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

function profileFrom(body) {
  const { firstname, lastname, email } = body ?? {};
  if (![firstname, lastname, email].every((value) => typeof value === "string" && value.trim())) {
    return null;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return null;

  return {
    firstname: firstname.trim(),
    lastname: lastname.trim(),
    email: email.trim().toLowerCase()
  };
}

function fail(res, status, message) {
  return res.status(status).json({ success: false, message });
}

exports.getAll = async (req, res) => {
  const users = await User.find();
  res.json({ success: true, message: "Users list retrieved successfully.", data: users });
};

exports.getByID = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 404, "User not found.");
  res.json({ success: true, message: "User retrieved successfully.", data: user });
};

exports.add = async (req, res) => {
  const profile = profileFrom(req.body);
  const password = req.body?.password;
  if (!profile) return fail(res, 400, "Enter a name and a valid email address.");
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return fail(res, 400, "Use a password with at least 8 characters and at most 72 bytes.");
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ ...profile, passwordHash });
    res.status(201).json({ success: true, message: "User added successfully.", data: user });
  } catch (error) {
    if (error.code === 11000) return fail(res, 409, "This email is already registered.");
    throw error;
  }
};

exports.signIn = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !password) {
    return fail(res, 400, "Enter your email and password.");
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    passwordHash: { $type: "string" }
  }).select("+passwordHash");

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return fail(res, 401, "Email or password is incorrect.");
  }

  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: user.id,
    algorithm: "HS256",
    expiresIn: "1h"
  });
  res.json({ success: true, message: "Signed in successfully.", token, data: user });
};

exports.update = async (req, res) => {
  if (req.userId !== req.params.id) return fail(res, 403, "You can only edit your own account.");
  const profile = profileFrom(req.body);
  if (!profile) return fail(res, 400, "Enter a name and a valid email address.");

  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...profile, updated: new Date() },
      { runValidators: true, new: true }
    );
    if (!user) return fail(res, 404, "User not found.");
    res.json({ success: true, message: "User updated successfully.", data: user });
  } catch (error) {
    if (error.code === 11000) return fail(res, 409, "This email is already registered.");
    throw error;
  }
};

exports.remove = async (req, res) => {
  if (req.userId !== req.params.id) return fail(res, 403, "You can only delete your own account.");
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return fail(res, 404, "User not found.");
  res.json({ success: true, message: "User deleted successfully." });
};
