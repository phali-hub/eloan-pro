const getPool = require('../_db');
const { requireAdmin } = require('../_auth');

module.exports = async (req, res) => {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    const admin = requireAdmin(req, res);
    if (!admin) return;
    try {
        const db = getPool();
        const { rows: [{ total_loans }] }  = await db.query('SELECT COUNT(*) AS total_loans FROM loans');
        const { rows: [{ pending }] }      = await db.query("SELECT COUNT(*) AS pending FROM loans WHERE status = 'pending'");
        const { rows: [{ approved }] }     = await db.query("SELECT COUNT(*) AS approved FROM loans WHERE status IN ('approved','disbursed')");
        const { rows: [{ customers }] }    = await db.query("SELECT COUNT(*) AS customers FROM users WHERE role = 'customer'");
        const { rows: [{ total_amount }] } = await db.query("SELECT COALESCE(SUM(amount),0) AS total_amount FROM loans WHERE status = 'disbursed'");
        res.json({ total_loans, pending, approved, customers, total_amount });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
