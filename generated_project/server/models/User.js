const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 20
  },
  passwordHash: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/.+\@.+\..+/, 'Please fill a valid email address']
  }
}, {
  validateBeforeSave: true
});

// Define JSON Schema for MongoDB schema validation
userSchema.options.validateBeforeSave = true;
userSchema.options.collation = { locale: 'en_US' };
userSchema.options.validator = {
  $jsonSchema: {
    bsonType: "object",
    required: ["username", "passwordHash", "email"],
    properties: {
      username: {
        bsonType: "string",
        description: "must be a string and is required"
      },
      passwordHash: {
        bsonType: "string",
        description: "must be a string and is required"
      },
      email: {
        bsonType: "string",
        pattern: ".+@.+\\..+",
        description: "must be a string and match the email pattern"
      }
    }
  }
};

module.exports = mongoose.model('User', userSchema);