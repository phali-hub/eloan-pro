const getPool = require('../_db');
const { requireAdmin } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const admin = requireAdmin(req, res);
    if (!admin) return;
    try {
        const db = getPool();
        const { rows } = await db.query(
            `SELECT l.*, lt.name AS loan_type_name, u.full_name, u.email
             FROM loans l
             JOIN loan_types lt ON l.loan_type_id = lt.id
             JOIN users u ON l.user_id = u.id
             ORDER BY l.applied_at DESC`
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};
