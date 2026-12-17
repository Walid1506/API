process.env.JWT_SECRET = 'secret-de-test'

const request = require('supertest')
const jwt = require('jsonwebtoken')

// Les modèles Sequelize sont simulés : les tests ne nécessitent pas de MySQL
jest.mock('../models', () => ({
    user: { create: jest.fn(), findOne: jest.fn(), findByPk: jest.fn() },
    refreshtoken: { create: jest.fn(), findOne: jest.fn(), destroy: jest.fn() },
    product: { findAndCountAll: jest.fn(), create: jest.fn() },
    category: { findAll: jest.fn(), create: jest.fn() },
}))

const models = require('../models')
const app = require('../app')

const fakeUser = (data) => ({ ...data, toJSON: () => ({ ...data }) })

describe('GET /', () => {
    it("indique que l'API est en ligne", async () => {
        const res = await request(app).get('/')
        expect(res.status).toBe(200)
        expect(res.body.message).toMatch(/en ligne/)
    })
})

describe('authGuard', () => {
    it('refuse une requête sans en-tête Authorization', async () => {
        const res = await request(app).get('/api/product')
        expect(res.status).toBe(401)
    })

    it('refuse un jeton signé avec un autre secret', async () => {
        const token = jwt.sign({ id: 1 }, 'mauvais-secret')
        const res = await request(app).get('/api/product').set('Authorization', `Bearer ${token}`)
        expect(res.status).toBe(401)
    })
})

describe('POST /api/auth/register', () => {
    beforeEach(() => jest.clearAllMocks())

    it('exige un email et un mot de passe', async () => {
        const res = await request(app).post('/api/auth/register').send({ email: 'a@b.fr' })
        expect(res.status).toBe(400)
        expect(models.user.create).not.toHaveBeenCalled()
    })

    it('refuse un mot de passe de moins de 8 caractères', async () => {
        const res = await request(app).post('/api/auth/register').send({ email: 'a@b.fr', password: 'court' })
        expect(res.status).toBe(400)
    })

    it('ignore le rôle envoyé par le client et ne renvoie pas le hash', async () => {
        models.user.create.mockImplementation(async (data) => fakeUser({ id: 1, ...data }))

        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'a@b.fr', password: 'motdepasse123', role: 'ADMIN' })

        expect(res.status).toBe(201)
        expect(models.user.create.mock.calls[0][0].role).toBe('USER')
        expect(res.body.password).toBeUndefined()
        expect(res.body.role).toBe('USER')
    })
})

describe('POST /api/auth/refresh', () => {
    it('exige un refresh token', async () => {
        const res = await request(app).post('/api/auth/refresh').send({})
        expect(res.status).toBe(400)
    })
})
