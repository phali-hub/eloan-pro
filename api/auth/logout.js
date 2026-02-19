const { clearAuthCookie } = require('../_auth');
module.exports = async (req, res) => {
    clearAuthCookie(res);
    res.json({ success: true });
};
