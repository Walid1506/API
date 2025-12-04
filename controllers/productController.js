    const db = require('../models')
    const Product = db.product
    const Category = db.category
    const Sequelize = require('sequelize')
    const Op = Sequelize.Op
        
    exports.getAllProducts = async (req, res) => {
        try {
            let page = 1
            if (req.query.page) {
                page = parseInt(req.query.page)
            }
            
            let limite = 10
            if (req.query.limit) {
                limite = parseInt(req.query.limit)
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
                selection = req.query.fields.split(',')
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