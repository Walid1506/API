const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
    try {
        const h = req.headers.authorization
        if (!h) return res.status(401).send("Pas autorisé")

        const t = h.split(' ')[1]
        const decoded = jwt.verify(t, process.env.JWT_SECRET)
        
        req.user = decoded
        next()
    } catch (e) {
        res.status(401).send("Token pas bon")
    }
}