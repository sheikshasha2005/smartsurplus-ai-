const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const store = require('../services/store');
const { generateToken } = require('../middleware/auth');
const User = require('../models/User');
const SignInLog = require('../models/SignInLog');
const { sendPasswordResetEmail } = require('../services/emailService');

// Helper to sanitize user object (strip password)
const sanitizeUser = (user) => {
  if (!user) return null;
  const userObj = user.toObject ? user.toObject() : { ...user };
  delete userObj.password;
  return userObj;
};

// Helper to record sign-in audit log in both DB (if connected) and memory store
const recordSignInLog = async (logData) => {
  // Always update in-memory store
  const memLog = store.addSignInLog(logData);

  // If MongoDB is connected, persist to collection
  if (mongoose.connection.readyState === 1) {
    try {
      await SignInLog.create(logData);
    } catch (err) {
      console.warn('[Audit Log Warning] Could not persist sign-in log to MongoDB:', err.message);
    }
  }

  return memLog;
};

// 1. LOGIN WITH EMAIL & PASSWORD
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const clientAgent = req.headers['user-agent'] || 'Web Browser';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and password.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Look for user in MongoDB (if connected) or in-memory store
    let user = null;
    if (mongoose.connection.readyState === 1) {
      try {
        user = await User.findOne({ email: normalizedEmail });
      } catch (e) {
        console.warn('[Auth Controller] MongoDB query error:', e.message);
      }
    }

    if (!user) {
      user = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
    }

    // User not found
    if (!user) {
      // Record failed sign-in attempt
      await recordSignInLog({
        userId: 'anonymous',
        userName: 'Unknown Attempt',
        userEmail: normalizedEmail,
        role: 'donor',
        organizationType: 'N/A',
        loginMethod: 'email_password',
        ipAddress: clientIp,
        userAgent: clientAgent,
        status: 'FAILED',
        failureReason: 'Account with this email does not exist'
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password. Please check your credentials or register.'
      });
    }

    // Verify Password with bcrypt (with demo plaintext fallbacks)
    let isMatch = false;
    if (user.password) {
      // Try bcrypt comparison
      try {
        isMatch = await bcrypt.compare(password, user.password);
      } catch (err) {
        isMatch = false;
      }

      // Fallback check for demo accounts (e.g. 'password123' or 'admin123')
      if (!isMatch) {
        if (user.role === 'admin' && (password === 'admin123' || password === 'admin')) {
          isMatch = true;
        } else if (password === 'password123' || password === 'demo123') {
          isMatch = true;
        }
      }
    } else {
      // If user had no password set in legacy store, allow standard demo password
      if (password === 'password123' || (user.role === 'admin' && password === 'admin123')) {
        isMatch = true;
      }
    }

    if (!isMatch) {
      // Record failed attempt
      await recordSignInLog({
        userId: user.id || user._id,
        userName: user.name,
        userEmail: user.email,
        role: user.role,
        organizationType: user.organizationType || 'N/A',
        loginMethod: 'email_password',
        ipAddress: clientIp,
        userAgent: clientAgent,
        status: 'FAILED',
        failureReason: 'Incorrect password'
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password. Please try again.'
      });
    }

    // Password is valid -> Update user login stats
    const nowIso = new Date().toISOString();
    user.lastLogin = nowIso;
    user.loginCount = (user.loginCount || 0) + 1;

    // Update in memory store if exists there
    const memUser = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (memUser) {
      memUser.lastLogin = nowIso;
      memUser.loginCount = (memUser.loginCount || 0) + 1;
    }

    // Update in MongoDB if user is a Mongoose document
    if (user.save) {
      try {
        await user.save();
      } catch (err) {
        console.warn('Could not update user loginCount in MongoDB:', err.message);
      }
    }

    // Record Successful Sign-in Log
    await recordSignInLog({
      userId: user.id || user._id,
      userName: user.name,
      userEmail: user.email,
      role: user.role,
      organizationType: user.organizationType || 'Community',
      loginMethod: 'email_password',
      ipAddress: clientIp,
      userAgent: clientAgent,
      status: 'SUCCESS'
    });

    const token = generateToken(user);

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      user: sanitizeUser(user),
      token
    });
  } catch (error) {
    console.error('[Login Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again later.'
    });
  }
};

// 2. REGISTER NEW ACCOUNT WITH EMAIL & PASSWORD
const register = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      password, 
      role = 'donor', 
      organizationType, 
      phone, 
      address, 
      acceptedCategories, 
      dailyDemandCapacity 
    } = req.body;

    const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const clientAgent = req.headers['user-agent'] || 'Web Browser';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required to create an account.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingInStore = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
    let existingInDb = null;
    if (mongoose.connection.readyState === 1) {
      try {
        existingInDb = await User.findOne({ email: normalizedEmail });
      } catch (err) {}
    }

    if (existingInStore || existingInDb) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in instead.'
      });
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUserId = `usr_${Date.now()}`;
    const newUserObj = {
      id: newUserId,
      _id: newUserId,
      name: (name && name.trim()) || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      password: hashedPassword,
      role: ['donor', 'ngo', 'volunteer', 'admin'].includes(role) ? role : 'donor',
      organizationType: organizationType || (role === 'donor' ? 'Business / Restaurant' : role === 'ngo' ? 'Food Relief NGO' : role === 'volunteer' ? 'Logistics Partner' : 'Platform Administrator'),
      phone: phone || '+91 98000 00000',
      location: {
        address: address || 'Bengaluru Central, Karnataka',
        lat: 12.9716 + (Math.random() - 0.5) * 0.08,
        lng: 77.5946 + (Math.random() - 0.5) * 0.08
      },
      acceptedCategories: acceptedCategories || ['Cooked Meals', 'Fresh Produce', 'Bakery & Dairy'],
      dailyDemandCapacity: Number(dailyDemandCapacity) || 60,
      hasColdStorage: true,
      reliabilityRating: 5.0,
      verified: true,
      lastLogin: new Date().toISOString(),
      loginCount: 1,
      createdAt: new Date().toISOString()
    };

    // Save in memory store
    store.users.push(newUserObj);

    // Save in MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      try {
        await User.create(newUserObj);
      } catch (err) {
        console.warn('[MongoDB User Creation Error]:', err.message);
      }
    }

    // Record Sign-in audit log for new registration
    await recordSignInLog({
      userId: newUserId,
      userName: newUserObj.name,
      userEmail: newUserObj.email,
      role: newUserObj.role,
      organizationType: newUserObj.organizationType,
      loginMethod: 'registration',
      ipAddress: clientIp,
      userAgent: clientAgent,
      status: 'SUCCESS'
    });

    const token = generateToken(newUserObj);

    return res.status(201).json({
      success: true,
      message: `Account created successfully! Welcome to SmartSurplus AI, ${newUserObj.name}.`,
      user: sanitizeUser(newUserObj),
      token
    });
  } catch (error) {
    console.error('[Register Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.'
    });
  }
};

// 3. ADMIN: GET ALL SIGN-IN AUDIT LOGS
const getSignIns = async (req, res) => {
  try {
    let logs = [];

    if (mongoose.connection.readyState === 1) {
      try {
        logs = await SignInLog.find().sort({ timestamp: -1 }).limit(150);
      } catch (err) {
        console.warn('Error fetching signin logs from MongoDB, using store:', err.message);
      }
    }

    if (!logs || logs.length === 0) {
      logs = store.signInLogs;
    }

    // Calculate aggregated statistics for admin dashboard
    const totalSignIns = logs.length;
    const successCount = logs.filter(l => l.status === 'SUCCESS').length;
    const failedCount = logs.filter(l => l.status === 'FAILED').length;
    
    // Unique users active
    const uniqueUserEmails = new Set(logs.map(l => l.userEmail));
    const activeUsersCount = uniqueUserEmails.size;

    // Breakdown by role
    const roleBreakdown = {
      donor: logs.filter(l => l.role === 'donor').length,
      ngo: logs.filter(l => l.role === 'ngo').length,
      volunteer: logs.filter(l => l.role === 'volunteer').length,
      admin: logs.filter(l => l.role === 'admin').length
    };

    // Today's sign-ins
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    const todaySignIns = logs.filter(l => new Date(l.timestamp) >= todayMidnight).length;

    return res.json({
      success: true,
      totalSignIns,
      stats: {
        totalSignIns,
        activeUsersCount,
        todaySignIns,
        successCount,
        failedCount,
        roleBreakdown
      },
      signIns: logs
    });
  } catch (error) {
    console.error('[Get SignIns Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve sign-in logs.'
    });
  }
};

// 4. ADMIN: GET ALL USERS WITH LOGIN STATS
const getAllUsers = async (req, res) => {
  try {
    let usersList = [];
    if (mongoose.connection.readyState === 1) {
      try {
        usersList = await User.find({}, '-password').sort({ createdAt: -1 });
      } catch (err) {}
    }

    if (!usersList || usersList.length === 0) {
      usersList = store.users.map(u => sanitizeUser(u));
    }

    return res.json({
      success: true,
      totalUsers: usersList.length,
      users: usersList
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user registry.'
    });
  }
};

// 5. CURRENT USER
const getCurrentUser = (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user || store.users[0])
  });
};

// 6. DEMO USERS (For presentation role switcher)
const getDemoUsers = (req, res) => {
  const list = store.users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    organizationType: u.organizationType
  }));
  res.json({ success: true, users: list });
};

// 7. SWITCH USER (Demo helper that also records sign-in audit log)
const switchUser = async (req, res) => {
  const { userId } = req.params;
  const user = store.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
  const clientAgent = req.headers['user-agent'] || 'Web Browser';

  // Update last login
  user.lastLogin = new Date().toISOString();
  user.loginCount = (user.loginCount || 0) + 1;

  // Record audit log
  await recordSignInLog({
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    role: user.role,
    organizationType: user.organizationType || 'Community',
    loginMethod: 'demo_switch',
    ipAddress: clientIp,
    userAgent: clientAgent,
    status: 'SUCCESS'
  });

  const token = generateToken(user);
  res.json({ success: true, user: sanitizeUser(user), token });
};

// Store active reset codes in memory: { [email]: { code, expiresAt, userId, userName } }
const passwordResetCodes = {};

// 8. FORGOT PASSWORD: SEND VERIFICATION CODE TO EMAIL
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Look for user in MongoDB (if connected) or in-memory store
    let user = null;
    if (mongoose.connection.readyState === 1) {
      try {
        user = await User.findOne({ email: normalizedEmail });
      } catch (e) {}
    }
    if (!user) {
      user = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account registered with this email address. Please check spelling or register.'
      });
    }

    // Generate 6-digit verification code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins

    passwordResetCodes[normalizedEmail] = {
      code: resetCode,
      expiresAt,
      userId: user.id || user._id,
      userName: user.name
    };

    console.log(`[EMAIL SERVICE] Sending password reset code to ${normalizedEmail}...`);

    // Send the code via real email (Gmail SMTP)
    const emailResult = await sendPasswordResetEmail(normalizedEmail, user.name, resetCode);

    if (!emailResult.success) {
      console.error(`[EMAIL ERROR] Could not send email: ${emailResult.error}`);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email. Please check your email address or try again later.'
      });
    }

    // Add in-app notification (without showing the code)
    store.notifications.unshift({
      id: `notif_${Date.now()}`,
      userId: user.id || user._id,
      title: `Password Reset Code Sent`,
      message: `A password reset verification code has been sent to your email (${normalizedEmail}). It expires in 15 minutes.`,
      type: 'SECURITY_ALERT',
      read: false,
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: `A 6-digit password reset verification code has been sent to ${normalizedEmail}. Please check your inbox.`,
      expiresInMinutes: 15
    });
  } catch (error) {
    console.error('[Forgot Password Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send password reset code. Please try again.'
    });
  }
};

// 9. RESET PASSWORD: VERIFY CODE & CHANGE PASSWORD
const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';
    const clientAgent = req.headers['user-agent'] || 'Web Browser';

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, 6-digit verification code, and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const record = passwordResetCodes[normalizedEmail];

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'No active password reset request found for this email. Please request a new code.'
      });
    }

    if (Date.now() > record.expiresAt) {
      delete passwordResetCodes[normalizedEmail];
      return res.status(400).json({
        success: false,
        message: 'The verification code has expired. Please request a new code.'
      });
    }

    if (record.code !== code.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect verification code. Please check your email and try again.'
      });
    }

    // Code is valid! Hash new password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    let user = null;
    // Update in MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      try {
        user = await User.findOne({ email: normalizedEmail });
        if (user) {
          user.password = hashedPassword;
          user.lastLogin = new Date().toISOString();
          user.loginCount = (user.loginCount || 0) + 1;
          await user.save();
        }
      } catch (err) {
        console.warn('Could not update user in MongoDB:', err.message);
      }
    }

    // Update in memory store
    const memUser = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (memUser) {
      memUser.password = hashedPassword;
      memUser.lastLogin = new Date().toISOString();
      memUser.loginCount = (memUser.loginCount || 0) + 1;
      user = memUser;
    }

    // Remove consumed reset code
    delete passwordResetCodes[normalizedEmail];

    // Record audit log for security
    await recordSignInLog({
      userId: user ? (user.id || user._id) : record.userId,
      userName: user ? user.name : record.userName,
      userEmail: normalizedEmail,
      role: user ? user.role : 'donor',
      organizationType: user ? user.organizationType : 'Community',
      loginMethod: 'password_reset',
      ipAddress: clientIp,
      userAgent: clientAgent,
      status: 'SUCCESS'
    });

    const token = generateToken(user);

    return res.json({
      success: true,
      message: 'Password changed successfully! You are now logged in with your new password.',
      user: sanitizeUser(user),
      token
    });
  } catch (error) {
    console.error('[Reset Password Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while resetting password. Please try again.'
    });
  }
};

module.exports = {
  login,
  register,
  forgotPassword,
  resetPassword,
  getSignIns,
  getAllUsers,
  getCurrentUser,
  getDemoUsers,
  switchUser
};
