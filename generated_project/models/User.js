const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(value) {
        return /\S+@\S+\.\S+/.test(value);
      },
      message: 'Please enter a valid email address'
    }
  },
  passwordHash: {
    type: String,
    required: true,
    select: false // Ensures that passwordHash is not returned in queries by default
  },
  transactions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction' // Assuming there's a Transaction model that users can make
  }]
});

// Middleware to hash password before saving
userSchema.pre('save', async function(next) {
  const user = this;
  if (!user.isModified('passwordHash')) return next();

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
  next();
});

// Static method to compare passwords
userSchema.statics.comparePassword = async function(password, candidatePassword) {
  return bcrypt.compare(password, candidatePassword);
};

module.exports = mongoose.model('User', userSchema);