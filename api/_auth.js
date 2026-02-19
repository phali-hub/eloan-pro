// api/_auth.js
const jwt    = require('jsonwebtoken');
const cookie = require('cookie');

const SECRET = process.env.JWT_SECRET || 'eloan_pro_secret_2025';

function setAuthCookie(res, user) {
    const token = jwt.sign(
        { id: user.id, full_name: user.full_name, email: user.email, role: user.role },
        SECRET,
        { expiresIn: '7d' }
    );
    res.setHeader('Set-Cookie', cookie.serialize('eloan_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/'
    }));
}

function clearAuthCookie(res) {
    res.setHeader('Set-Cookie', cookie.serialize('eloan_token', '', {
        httpOnly: true, maxAge: 0, path: '/'
    }));
}

function getUser(req) {
    try {
        const cookies = cookie.parse(req.headers.cookie || '');
        if (!cookies.eloan_token) return null;
        return jwt.verify(cookies.eloan_token, SECRET);
    } catch { return null; }
}

function requireAuth(req, res) {
    const user = getUser(req);
    if (!user) { res.status(401).json({ error: 'Not logged in.' }); return null; }
    return user;
}

function requireAdmin(req, res) {
    const user = getUser(req);
    if (!user || user.role !== 'admin') { res.status(403).json({ error: 'Admins only.' }); return null; }
    return user;
}

module.exports = { setAuthCookie, clearAuthCookie, getUser, requireAuth, requireAdmin };
