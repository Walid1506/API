const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const models = require('../models')

const User = models.user
const RefreshToken = models.refreshtoken

const getExpiryDate = () => {
    let date = new Date()
    date.setDate(date.getDate() + 7)
    return date
}

const generateAndSaveRefreshToken = async (u) => {
    const expiryDate = getExpiryDate()
    
    const refresh = jwt.sign(
        { id: u.id, type: 'refresh' }, 
        process.env.JWT_SECRET, 
        { expiresIn: '7d' } 
    ) 

    await RefreshToken.create({
        token: refresh,
        userId: u.id,
        expiryDate: expiryDate
    })
    
    return refresh
}

// Retire le hash du mot de passe avant tout envoi au client
const toPublicUser = (u) => {
    const { password, ...publicUser } = u.toJSON()
    return publicUser
}

exports.register = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({ message: "Email et mot de passe requis" })
        }
        if (password.length < 8) {
            return res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères" })
        }

        let hash = await bcrypt.hash(password, 10)
        // Le rôle n'est jamais choisi par le client : un compte créé via l'API est toujours USER
        let newUser = await User.create({
            email: email,
            password: hash,
            role: 'USER'
        })
        res.status(201).json(toPublicUser(newUser))
    } catch (e) {
        if (e.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: "Cet email est déjà utilisé" })
        }
        res.status(500).send(e.message)
    }
}

exports.login = async (req, res) => {
    try {
        const u = await User.findOne({ where: { email: req.body.email } })
        if (!u) {
            return res.status(401).json({ message: "Erreur login" })
        }
        
        const valid = await bcrypt.compare(req.body.password, u.password)
        if (!valid) {
            return res.status(401).json({ message: "Erreur login" })
        }

        const token = jwt.sign(
            { id: u.id, email: u.email, role: u.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '15m' }
        )

        const refresh = await generateAndSaveRefreshToken(u)

        res.json({ accessToken: token, refreshToken: refresh })

    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

exports.refreshToken = async (req, res) => {
    const requestToken = req.body.refreshToken

    if (!requestToken) {
        return res.status(400).json({ message: "Refresh Token requis" })
    }

    try {
        let dbToken = await RefreshToken.findOne({ where: { token: requestToken } })

        if (!dbToken) {
            return res.status(403).json({ message: "Refresh token inconnu" })
        }

        if (dbToken.expiryDate < new Date()) {
            await RefreshToken.destroy({ where: { id: dbToken.id } })
            return res.status(403).json({ message: "Refresh token expiré, veuillez vous reconnecter" })
        }

        const u = await User.findByPk(dbToken.userId)
        if (!u) {
            await RefreshToken.destroy({ where: { id: dbToken.id } })
            return res.status(403).json({ message: "Utilisateur introuvable" })
        }

        await RefreshToken.destroy({ where: { id: dbToken.id } })

        const newAccessToken = jwt.sign(
            { id: u.id, email: u.email, role: u.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '15m' }
        )
        
        const newRefreshToken = await generateAndSaveRefreshToken(u)

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken })

    } catch (e) {
        res.status(500).send(e.message)
    }
}

exports.logout = async (req, res) => {
    try {
        await RefreshToken.destroy({ where: { token: req.body.refreshToken } })
        res.json({ message: "Déconnecté avec succès" })
    } catch (e) {
        res.status(500).send(e)
    }
}

exports.getProfile = async (req, res) => {
    try {
        let u = await User.findByPk(req.user.id)
        if (!u) return res.status(404).send("User not found")
        res.json(toPublicUser(u))
    } catch (e) {
        res.status(500).send(e.message)
    }
}