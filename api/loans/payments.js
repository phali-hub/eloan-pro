const getPool = require('../_db');
const { requireAuth, requireAdmin } = require('../_auth');

module.exports = async (req, res) => {
    const db = getPool();
    try {
        if (req.method === 'GET') {
            const user = requireAuth(req, res);
            if (!user) return;
            const { loan_id } = req.query;
            if (!loan_id) return res.status(400).json({ error: 'loan_id required.' });
            const { rows } = await db.query(
                'SELECT * FROM payments WHERE loan_id = $1 ORDER BY payment_date ASC', [loan_id]
            );
            return res.json(rows);
        }
        if (req.method === 'PUT') {
            const admin = requireAdmin(req, res);
            if (!admin) return;
            const { payment_id } = req.body;
            if (!payment_id) return res.status(400).json({ error: 'payment_id required.' });
            await db.query("UPDATE payments SET status = 'paid' WHERE id = $1", [payment_id]);
            return res.json({ success: true });
        }
        res.status(405).json({ error: 'Method not allowed' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
