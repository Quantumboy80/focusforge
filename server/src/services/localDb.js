const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const USERS_FILE = path.join(__dirname, '../../data/users.json');

const ensureDir = () => {
  const dir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([]));
  }
};

const readUsers = () => {
  ensureDir();
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writeUsers = (users) => {
  ensureDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

const localDb = {
  findUserByEmail: async (email) => {
    const users = readUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  findUserById: async (id) => {
    const users = readUsers();
    return users.find(u => u.id === id || u._id === id);
  },
  createUser: async (email, password, name) => {
    const users = readUsers();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = {
      id: 'usr-' + Date.now(),
      _id: 'usr-' + Date.now(),
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      streak: 5,
      authProvider: 'email'
    };
    users.push(newUser);
    writeUsers(users);
    return newUser;
  },
  updateUser: async (id, updates) => {
    const users = readUsers();
    const idx = users.findIndex(u => u.id === id || u._id === id);
    if (idx !== -1) {
      if (updates.password) {
        const salt = await bcrypt.genSalt(10);
        updates.password = await bcrypt.hash(updates.password, salt);
      }
      users[idx] = { ...users[idx], ...updates };
      writeUsers(users);
      return users[idx];
    }
    return null;
  }
};

module.exports = localDb;
