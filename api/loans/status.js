const getPool = require('../_db');
const { requireAdmin } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
    const admin = requireAdmin(req, res);
    if (!admin) return;
    try {
        const { id, status } = req.body;
        if (!id || !status) return res.status(400).json({ error: 'id and status required.' });
        const db = getPool();
        await db.query('UPDATE loans SET status = $1, updated_at = NOW() WHERE id = $2', [status, id]);
        if (status === 'disbursed') {
            const { rows: loans } = await db.query('SELECT * FROM loans WHERE id = $1', [id]);
            const loan  = loans[0];
            const today = new Date();
            for (let i = 1; i <= loan.tenure_months; i++) {
                const d = new Date(today.getFullYear(), today.getMonth() + i, today.getDate());
                await db.query(
                    "INSERT INTO payments (loan_id, amount, payment_date, status) VALUES ($1,$2,$3,'pending')",
                    [loan.id, loan.monthly_emi, d.toISOString().split('T')[0]]
                );
            }
        }
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
