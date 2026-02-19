const getPool = require('../_db');
const { requireAdmin } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const admin = requireAdmin(req, res);
    if (!admin) return;
    try {
        const db = getPool();
        const { rows } = await db.query(
            "SELECT id, full_name, email, phone, address, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC"
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};
