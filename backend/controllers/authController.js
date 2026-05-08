const Account = require('../models/Account');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Secret key for JWT. In production, this should be in .env
const JWT_SECRET = process.env.JWT_SECRET || 'smartvision-super-secret-key-12345';

class AuthController {
  async signup(req, res) {
    try {
      const { username, password, role } = req.body;

      if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password are required' });
      }

      // Check if user already exists
      const existingUser = await Account.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Username already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create new account
      const account = new Account({
        username,
        password: hashedPassword,
        role: role === 'admin' ? 'admin' : 'user'
      });

      await account.save();

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        account: {
          id: account._id,
          username: account.username,
          role: account.role
        }
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password are required' });
      }

      // Find user
      const account = await Account.findOne({ username });
      if (!account) {
        return res.status(400).json({ success: false, message: 'Invalid credentials' });
      }

      // Validate password
      const isMatch = await bcrypt.compare(password, account.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Invalid credentials' });
      }

      // Create and assign a token
      const token = jwt.sign(
        { id: account._id, username: account.username, role: account.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Logged in successfully',
        token,
        account: {
          id: account._id,
          username: account.username,
          role: account.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  // Helper method to create initial admin if no accounts exist
  async createInitialAdmin(req, res) {
    try {
      const count = await Account.countDocuments();
      if (count > 0) {
        return res.status(400).json({ success: false, message: 'Accounts already exist' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      const account = new Account({
        username: 'admin',
        password: hashedPassword,
        role: 'admin'
      });

      await account.save();

      res.json({
        success: true,
        message: 'Initial admin created (username: admin, password: admin123)',
        account: { username: account.username, role: account.role }
      });
    } catch (error) {
      console.error('Initial admin error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
}

module.exports = new AuthController();
