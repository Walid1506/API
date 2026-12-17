const express = require("express")
const cors = require("cors")

const authRoutes = require('./routes/authRoutes')
const productRoutes = require('./routes/productRoutes')
const categoryRoutes = require('./routes/categoryRoutes')

const app = express()

app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
  res.json({ message: "API Marketplace en ligne" })
})

app.use('/api/auth', authRoutes)
app.use('/api/product', productRoutes)
app.use('/api/category', categoryRoutes)

module.exports = app
