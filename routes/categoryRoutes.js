const express = require('express')
const router = express.Router()
const categoryController = require('../controllers/categoryController')
const authGuard = require('../middleware/authGuard') 

router.post('/', authGuard, categoryController.createCategory)
router.get('/', authGuard, categoryController.getAllCategories) 

module.exports = router