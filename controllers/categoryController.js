const db = require('../models')
const Category = db.category

exports.createCategory = async (req, res) => {
    try {
       
        if (!req.body.name) {
            return res.status(400).send("Le nom de la catégorie est obligatoire")
        }
        
        const newCat = await Category.create({ 
            name: req.body.name,
            description: req.body.description 
        })
        
        res.status(201).json(newCat)
    } catch (e) {
        res.status(500).send(e.message)
    }
}

exports.getAllCategories = async (req, res) => {
    try {
        const cats = await Category.findAll()
        res.json(cats)
    } catch (e) {
        res.status(500).send(e.message)
    }
}