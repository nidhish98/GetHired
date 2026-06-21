/*
 * User.model.js
 * -------------
 * Mongoose schema and model for application users.
 *
 * Fields:
 *   - name:     display name (required)
 *   - email:    unique login identifier (required)
 *   - password: bcrypt-hashed password (required)
 *
 * The pre-save hook automatically hashes the password if it has been
 * modified.  The comparePassword instance method is used at login to
 * verify the plain-text password against the stored hash.
 */

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
  },
  { timestamps: true }
);

// ---------------------------------------------------------------------
// Pre-save hook — hash password when it is new or changed
// ---------------------------------------------------------------------
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ---------------------------------------------------------------------
// Instance method — compare a candidate password with the stored hash
// ---------------------------------------------------------------------
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
