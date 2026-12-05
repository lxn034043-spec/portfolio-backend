const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  title: String,
  completion: Date,
  description: String,
  role: String,
  outcome: String,
  status: String,
  completionYear: Number,
  image: String,
  imageAlt: String,
  openImage: Boolean
});

projectSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    delete ret._id;
  }
});

module.exports = mongoose.model("Project", projectSchema);
