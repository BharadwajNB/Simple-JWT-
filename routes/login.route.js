const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const userModel = require('../models/users');
const { setAuthCookie, clearAuthCookie, requireAuth } = require('../middleware/auth');

// Only plain text is accepted, so a query object like {"$ne": null} never reaches MongoDB
const isText = (value) => typeof value === 'string' && value.trim() !== '';

// Public routes
router.get('/', (req, res) => {
    res.render('home');
});

router.get('/create', (req, res) => {
    res.render('create');
});

router.get('/login', (req, res) => {
    res.render('login');
});

router.post('/create', async (req, res, next) => {
    try {
        const { username, email, password, age } = req.body;
        if (!isText(username) || !isText(email) || !isText(password)) {
            return res.status(400).send('Username, email and password are required');
        }

        if (await userModel.exists({ email })) {
            return res.status(409).send('An account with this email already exists');
        }

        const hash = await bcrypt.hash(password, 10);
        const user = await userModel.create({ username, email, password: hash, age: age || undefined });

        setAuthCookie(res, user);
        res.redirect('/dashboard');
    } catch (err) {
        if (err.name === 'ValidationError') return res.status(400).send('Age must be a number');
        next(err);
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = isText(email) && isText(password) && await userModel.findOne({ email });

        // Same reply for an unknown email and a wrong password
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).send('Wrong email or password');
        }

        setAuthCookie(res, user);
        res.redirect('/dashboard');
    } catch (err) {
        next(err);
    }
});

router.post('/logout', (req, res) => {
    clearAuthCookie(res);
    res.redirect('/login');
});

// Protected routes
async function loadUser(req, res, next) {
    try {
        const user = await userModel.findById(req.user.id).select('username email age -_id');
        if (!user) {
            clearAuthCookie(res);
            return res.status(401).json({ message: 'This account no longer exists' });
        }
        req.account = user;
        next();
    } catch (err) {
        next(err);
    }
}

router.get('/dashboard', requireAuth, loadUser, (req, res) => {
    res.render('dashboard', { user: req.account });
});

router.get('/profile', requireAuth, loadUser, (req, res) => {
    res.json(req.account);
});

module.exports = router;
