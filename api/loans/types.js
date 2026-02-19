const getPool = require('../_db');
const { requireAdmin } = require('../_auth');

module.exports = async (req, res) => {
    const db = getPool();
    try {
        if (req.method === 'GET') {
            const { rows } = await db.query('SELECT * FROM loan_types ORDER BY name');
            return res.json(rows);
        }
        if (req.method === 'POST') {
            const admin = requireAdmin(req, res);
            if (!admin) return;
            const { name, interest_rate, max_amount, max_tenure_months, description } = req.body;
            if (!name || !interest_rate || !max_amount || !max_tenure_months) return res.status(400).json({ error: 'All fields required.' });
            await db.query(
                'INSERT INTO loan_types (name, interest_rate, max_amount, max_tenure_months, description) VALUES ($1,$2,$3,$4,$5)',
                [name, interest_rate, max_amount, max_tenure_months, description || '']
            );
            return res.json({ success: true });
        }
        res.status(405).json({ error: 'Method not allowed' });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
