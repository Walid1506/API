    const db = require('../models')
    const Product = db.product
    const Category = db.category
    const Sequelize = require('sequelize')
    const Op = Sequelize.Op

    const CHAMPS_AUTORISES = ['id', 'name', 'price', 'stock', 'categoryId', 'createdAt', 'updatedAt']
    const LIMITE_MAX = 100
        
    exports.getAllProducts = async (req, res) => {
        try {
            let page = 1
            if (req.query.page) {
                page = Math.max(1, parseInt(req.query.page) || 1)
            }
            
            let limite = 10
            if (req.query.limit) {
                limite = Math.min(LIMITE_MAX, Math.max(1, parseInt(req.query.limit) || 10))
            }

            let offset = (page - 1) * limite

            let ordre = [['createdAt', 'DESC']]
            if (req.query.sort) {
                let sens = 'ASC'
                let champ = req.query.sort
                if (req.query.sort.startsWith('-')) {
                    sens = 'DESC'
                    champ = req.query.sort.substring(1)
                }
                if (champ === 'name' || champ === 'price' || champ === 'createdAt') {
                    ordre = [[champ, sens]]
                }
            }

            let selection = null
            if (req.query.fields) {
                // Seuls les champs publics du modèle peuvent être demandés
                selection = req.query.fields.split(',')
                    .map(f => f.trim())
                    .filter(f => CHAMPS_AUTORISES.includes(f))
                if (selection.indexOf('id') === -1) {
                    selection.push('id')
                }
            }

            let condition = {}
            
            if (req.query.categoryId) {
                condition.categoryId = req.query.categoryId
            }

            if (req.query.minPrice) {
                if (!condition.price) condition.price = {}
                condition.price[Op.gte] = req.query.minPrice
            }
            
            if (req.query.maxPrice) {
                if (!condition.price) condition.price = {}
                condition.price[Op.lte] = req.query.maxPrice
            }

            if (req.query.search) {
                condition.name = { [Op.like]: '%' + req.query.search + '%' }
            }

            let jointures = []
            if (req.query.include === 'category') {
                jointures.push({
                    model: Category,
                    as: 'category',
                    attributes: ['id', 'name']
                })
            }

            let resultat = await Product.findAndCountAll({
                where: condition,
                order: ordre,
                attributes: selection,
                include: jointures,
                limit: limite,
                offset: offset
            })

            res.json({
                success: true,
                data: resultat.rows,
                total: resultat.count
            })

        } catch (err) {
            res.status(500).send(err.message)
        }
    }

    exports.createProduct = async (req, res) => {
        try {
            if (!req.body.name || !req.body.price || !req.body.categoryId) {
                return res.status(400).send("Infos manquantes")
            }

            const newProd = await Product.create({
                name: req.body.name,
                price: req.body.price,
                stock: req.body.stock || 0,
                categoryId: req.body.categoryId
            })

            res.status(201).json(newProd)
        } catch (e) {
            res.status(500).send(e.message)
        }
    }