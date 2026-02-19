const bcrypt  = require('bcryptjs');
const getPool = require('../_db');

module.exports = async (req, res) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    try {
        const { full_name, email, phone, address, password } = req.body;
        if (!full_name || !email || !password) return res.status(400).json({ error: 'Name, email and password required.' });
        const db = getPool();
        const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length) return res.status(409).json({ error: 'Email already registered.' });
        const hash = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (full_name, email, phone, address, password_hash) VALUES ($1,$2,$3,$4,$5)',
            [full_name, email, phone || null, address || null, hash]
        );
        res.json({ success: true, message: 'Registration successful. Please login.' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
