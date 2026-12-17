require('dotenv').config()

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET n'est pas défini : copiez .env.example vers .env et renseignez-le.")
    process.exit(1)
}

const app = require('./app')
const { sequelize } = require("./models")

const PORT = process.env.PORT || 8080

// alter: true modifie les tables pour suivre les modèles : pratique en développement,
// dangereux en production où le schéma doit évoluer par migrations (sequelize-cli)
const syncOptions = process.env.NODE_ENV === 'production' ? {} : { alter: true }

sequelize.sync(syncOptions).then(() => {
    console.log(`Base de données synchronisée (${process.env.NODE_ENV || 'development'})`)
    app.listen(PORT, () => {
        console.log(`Serveur lancé sur http://localhost:${PORT}`)
    })
}).catch(err => {
    console.error("Erreur DB:", err.message)
    process.exit(1)
})
