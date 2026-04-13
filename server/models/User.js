const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema — represents an HR user or a Candidate user
 * @property {String} name - Full name of the user
 * @property {String} email - Unique email address
 * @property {String} password - Hashed password (bcrypt)
 * @property {String} role - 'hr' or 'candidate'
 * @property {String} phone - Optional phone (candidates)
 * @property {String} company - Optional company name (HR)
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['hr', 'candidate'],
      required: [true, 'Role is required'],
    },
    phone: {
      type: String,
      default: '',
    },
    company: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Compare entered password with hashed password in DB
 * @param {String} candidatePassword - The plain text password to compare
 * @returns {Boolean} Whether the passwords match
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
