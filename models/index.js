const Sequelize = require("sequelize")


const sequelize = new Sequelize(
  process.env.DB_NAME || "shop_db",  
  process.env.DB_USER || "root",     
  process.env.DB_PASSWORD || "root", 
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",
    logging: false
  }
)

const db = {}

db.Sequelize = Sequelize
db.sequelize = sequelize


db.user = require("./user.js")(sequelize, Sequelize)
db.refreshtoken = require("./refreshtoken.js")(sequelize, Sequelize)
db.category = require("./category.js")(sequelize, Sequelize)
db.product = require("./product.js")(sequelize, Sequelize)


db.refreshtoken.belongsTo(db.user, { foreignKey: "userId", targetKey: "id" })
db.user.hasOne(db.refreshtoken, { foreignKey: "userId", targetKey: "id" })

db.category.hasMany(db.product, { as: "products", foreignKey: "categoryId" })
db.product.belongsTo(db.category, { as: "category", foreignKey: "categoryId" })

module.exports = db