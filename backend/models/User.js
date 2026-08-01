const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["public", "authority"], default: "public" },
    // Authority accounts represent the local body / ward office / verified volunteer
    // moderating issues in their area. See backend/.env.example for the invite code.
    department: { type: String, default: "" }, // e.g. "Ward 12 Sanitation" - only used for authority
    points: { type: Number, default: 0 }, // civic engagement points, powers the leaderboard
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
