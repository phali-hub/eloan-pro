const getPool = require('../_db');
const { requireAuth } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const user = requireAuth(req, res);
    if (!user) return;
    try {
        const db = getPool();
        const { rows } = await db.query(
            `SELECT l.*, lt.name AS loan_type_name, lt.interest_rate
             FROM loans l JOIN loan_types lt ON l.loan_type_id = lt.id
             WHERE l.user_id = $1 ORDER BY l.applied_at DESC`,
            [user.id]
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};
