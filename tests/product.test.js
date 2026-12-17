process.env.JWT_SECRET = 'secret-de-test'

const request = require('supertest')
const jwt = require('jsonwebtoken')

jest.mock('../models', () => ({
    user: {},
    refreshtoken: {},
    product: { findAndCountAll: jest.fn(), create: jest.fn() },
    category: {},
}))

const models = require('../models')
const app = require('../app')

const token = jwt.sign({ id: 1, role: 'USER' }, 'secret-de-test')
const auth = { Authorization: `Bearer ${token}` }

describe('GET /api/product', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        models.product.findAndCountAll.mockResolvedValue({ rows: [], count: 0 })
    })

    it('ne transmet que les champs autorisés à Sequelize', async () => {
        await request(app).get('/api/product?fields=name,password,price').set(auth)
        const { attributes } = models.product.findAndCountAll.mock.calls[0][0]
        expect(attributes).toEqual(['name', 'price', 'id'])
    })

    it('plafonne la taille de page à 100', async () => {
        await request(app).get('/api/product?limit=100000').set(auth)
        expect(models.product.findAndCountAll.mock.calls[0][0].limit).toBe(100)
    })

    it('ramène une page invalide à la première page', async () => {
        await request(app).get('/api/product?page=-3').set(auth)
        expect(models.product.findAndCountAll.mock.calls[0][0].offset).toBe(0)
    })

    it('ignore un tri sur une colonne non autorisée', async () => {
        await request(app).get('/api/product?sort=-password').set(auth)
        expect(models.product.findAndCountAll.mock.calls[0][0].order).toEqual([['createdAt', 'DESC']])
    })
})

describe('POST /api/product', () => {
    it('refuse un produit incomplet', async () => {
        const res = await request(app).post('/api/product').set(auth).send({ name: 'Clavier' })
        expect(res.status).toBe(400)
        expect(models.product.create).not.toHaveBeenCalled()
    })
})
