const bcrypt  = require('bcryptjs');
const getPool = require('../_db');
const { requireAuth } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const user = requireAuth(req, res);
    if (!user) return;
    try {
        const { old_password, new_password } = req.body;
        if (!old_password || !new_password) return res.status(400).json({ error: 'All fields required.' });
        if (new_password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        const db = getPool();
        const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [user.id]);
        const match = await bcrypt.compare(old_password, rows[0].password_hash);
        if (!match) return res.status(400).json({ error: 'Current password is incorrect.' });
        const hash = await bcrypt.hash(new_password, 10);
        await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, user.id]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
