const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  firstname: { type: String, trim: true, required: true },
  lastname: { type: String, trim: true, required: true },
  email: { type: String, trim: true, lowercase: true, required: true },
  password: { type: String, select: false },
  passwordHash: { type: String, select: false },
  created: { type: Date, default: Date.now },
  updated: { type: Date, default: Date.now }
});

userSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { passwordHash: { $type: "string" } } }
);

userSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.password;
    delete ret.passwordHash;
  }
});

userSchema.statics.migrateLegacyPasswords = async function () {
  const users = this.collection;
  const legacy = users.find(
    { password: { $exists: true } },
    { projection: { email: 1, password: 1 } }
  );
  for await (const user of legacy) {
    const filter = { _id: user._id, password: user.password };
    const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
    const update = { $unset: { password: "" } };

    if (email && typeof user.password === "string" && user.password) {
      update.$set = { email, passwordHash: await bcrypt.hash(user.password, 12) };
    }

    try {
      await users.updateOne(filter, update);
    } catch (error) {
      // Keep duplicate legacy profiles, while giving the email only one login.
      if (error.code !== 11000) throw error;
      await users.updateOne(filter, { $unset: { password: "" } });
    }
  }
};

module.exports = mongoose.model("User", userSchema);
