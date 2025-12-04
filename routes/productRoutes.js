const express = require('express')
const router = express.Router()
const productController = require('../controllers/productController')
const authGuard = require('../middleware/authGuard')


router.get('/', authGuard, productController.getAllProducts)


router.post('/', authGuard, productController.createProduct)

module.exports = router