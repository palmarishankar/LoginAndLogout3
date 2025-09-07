const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const router = express.Router();


router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    
   
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
 
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      
      if (row) {
        return res.status(409).json({ message: 'User already exists' });
      }
      
 
      const hashedPassword = await bcrypt.hash(password, 12);
      
    
      db.run('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword], function(err) {
        if (err) {
          return res.status(500).json({ message: 'Error creating user' });
        }
        
        res.status(201).json({ message: 'User created successfully' });
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});


router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
  
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
  
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' });
      }
      
      if (!row) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
   
      const isMatch = await bcrypt.compare(password, row.password);
      
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      
     
      req.session.userId = row.id;
      req.session.email = row.email;
      
      res.json({ 
        message: 'Login successful', 
        user: { id: row.id, email: row.email } 
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});


router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out' });
    }
    
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
});


router.get('/status', (req, res) => {
  if (req.session.userId) {
    res.json({ 
      authenticated: true, 
      user: { id: req.session.userId, email: req.session.email } 
    });
  } else {
    res.json({ authenticated: false });
  }
});

module.exports = router;