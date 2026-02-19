const bcrypt  = require('bcryptjs');
const getPool = require('../_db');
const { setAuthCookie } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });
        const db = getPool();
        const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (!rows.length) return res.status(401).json({ error: 'Invalid email or password.' });
        const user = rows[0];
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) return res.status(401).json({ error: 'Invalid email or password.' });
        setAuthCookie(res, user);
        res.json({ success: true, user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role } });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
