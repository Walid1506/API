require('dotenv').config()

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET n'est pas défini : copiez .env.example vers .env et renseignez-le.")
    process.exit(1)
}

const express = require("express")
const cors = require("cors")
const { sequelize } = require("./models")

const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const categoryRoutes = require('./routes/categoryRoutes')

const PORT = process.env.PORT || 8080
const server = express()

server.use(cors())
server.use(express.json())

server.get("/", (req, res) => {
  res.json({ message: "API Marketplace en ligne" })
})

server.use('/api/auth', authRoutes)
server.use('/api/product', productRoutes)
server.use('/api/category', categoryRoutes)


sequelize.sync({ alter: true }).then(() => {
    console.log("Remise à zéro des tables)")
    server.listen(PORT, () => {
        console.log(`Serveur lancé sur http://localhost:${PORT}`)
    })
}).catch(err => {
    console.log("Erreur DB:", err)
})
