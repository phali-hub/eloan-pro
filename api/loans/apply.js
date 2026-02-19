const getPool = require('../_db');
const { requireAuth } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const user = requireAuth(req, res);
    if (!user) return;
    try {
        const { loan_type_id, amount, tenure_months, purpose } = req.body;
        if (!loan_type_id || !amount || !tenure_months) return res.status(400).json({ error: 'All fields required.' });
        const db = getPool();
        const { rows: typeRows } = await db.query('SELECT * FROM loan_types WHERE id = $1', [loan_type_id]);
        if (!typeRows.length) return res.status(400).json({ error: 'Invalid loan type.' });
        const type = typeRows[0];
        const r   = type.interest_rate / 100 / 12;
        const emi = (amount * r * Math.pow(1 + r, tenure_months)) / (Math.pow(1 + r, tenure_months) - 1);
        const result = await db.query(
            'INSERT INTO loans (user_id, loan_type_id, amount, tenure_months, purpose, monthly_emi) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
            [user.id, loan_type_id, amount, tenure_months, purpose || '', parseFloat(emi.toFixed(2))]
        );
        res.json({ success: true, loan_id: result.rows[0].id, monthly_emi: emi.toFixed(2) });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
