const { getUser } = require('../_auth');
module.exports = async (req, res) => {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Not logged in.' });
    res.json({ user });
};
