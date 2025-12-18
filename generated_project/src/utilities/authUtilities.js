// src/utilities/authUtilities.js

const authenticateUser = (username, password) => {
  // Simulate user authentication logic
  // For example, check against a database of users
  const validUsers = [
    { username: 'admin', password: 'password123' },
    { username: 'user', password: 'userpassword' }
  ];

  const foundUser = validUsers.find(user => user.username === username && user.password === password);
  return !!foundUser;
};

const registerUser = (username, password) => {
  // Simulate user registration logic
  // For example, add the new user to a database of users
  const validUsers = [];
  const existingUser = validUsers.find(user => user.username === username);

  if (!existingUser) {
    validUsers.push({ username, password });
    return true;
  }

  return false;
};

module.exports = {
  authenticateUser,
  registerUser
};