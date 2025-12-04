  var DataTypes = require("sequelize").DataTypes
  var catModel = require("./category")
  var prodModel = require("./product")
  var tokenModel = require("./refreshtoken")
  var userModel = require("./user")

  function initModels(sequelize) {
    var Category = catModel(sequelize, DataTypes)
    var Product = prodModel(sequelize, DataTypes)
    var RefreshToken = tokenModel(sequelize, DataTypes)
    var User = userModel(sequelize, DataTypes)

    Product.belongsTo(Category, { as: "category", foreignKey: "categoryId" })
    Category.hasMany(Product, { as: "products", foreignKey: "categoryId" })
    
    RefreshToken.belongsTo(User, { as: "user", foreignKey: "userId" })
    User.hasMany(RefreshToken, { as: "refreshtokens", foreignKey: "userId" })

    return {
      Category,
      Product,
      RefreshToken,
      User,
    }
  }

  module.exports = initModels