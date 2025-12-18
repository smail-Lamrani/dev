import bcrypt from 'bcryptjs';

class UserAuth {
  constructor() {
    this.authToken = 'user_auth_token';
  }

  registerUser(username, password) {
    return new Promise((resolve, reject) => {
      if (!username || !password) {
        return reject(new Error('Username and password are required.'));
      }
      bcrypt.hash(password, 10, (err, hash) => {
        if (err) {
          return reject(new Error('Error hashing password.'));
        }
        try {
          const users = JSON.parse(localStorage.getItem('users')) || {};
          if (users[username]) {
            return reject(new Error('Username already exists.'));
          }
          users[username] = hash;
          localStorage.setItem('users', JSON.stringify(users));
          resolve();
        } catch (error) {
          reject(new Error('Error storing user data.'));
        }
      });
    });
  }

  loginUser(username, password) {
    return new Promise((resolve, reject) => {
      if (!username || !password) {
        return reject(new Error('Username and password are required.'));
      }
      try {
        const users = JSON.parse(localStorage.getItem('users')) || {};
        const storedHash = users[username];
        if (!storedHash) {
          return reject(new Error('User not found.'));
        }
        bcrypt.compare(password, storedHash, (err, result) => {
          if (err) {
            return reject(new Error('Error comparing passwords.'));
          }
          if (result) {
            localStorage.setItem(this.authToken, username);
            resolve();
          } else {
            reject(new Error('Incorrect password.'));
          }
        });
      } catch (error) {
        reject(new Error('Error retrieving user data.'));
      }
    });
  }

  logoutUser() {
    localStorage.removeItem(this.authToken);
  }

  isAuthenticated() {
    const authToken = localStorage.getItem(this.authToken);
    return !!authToken;
  }

  getCurrentUser() {
    return localStorage.getItem(this.authToken);
  }
}

export default new UserAuth();