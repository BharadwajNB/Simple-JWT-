const jwt = require('jsonwebtoken');

const ONE_HOUR = 60 * 60;

const cookieOptions = {
    httpOnly: true, // page scripts cannot read the token
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict'
};

// Sign a token for the user and store it in an HTTP-only cookie
function setAuthCookie(res, user) {
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: ONE_HOUR
    });
    res.cookie('token', token, { ...cookieOptions, maxAge: ONE_HOUR * 1000 });
}

function clearAuthCookie(res) {
    res.clearCookie('token', cookieOptions);
}

// Let the request through only if it carries a valid token
function requireAuth(req, res, next) {
    try {
        req.user = jwt.verify(req.cookies.token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        next();
    } catch (err) {
        clearAuthCookie(res);
        // Browsers go to the login page, API clients get a 401
        if (req.accepts(['json', 'html']) === 'html') return res.redirect('/login');
        res.status(401).json({ message: 'Please log in first' });
    }
}

module.exports = { setAuthCookie, clearAuthCookie, requireAuth };
