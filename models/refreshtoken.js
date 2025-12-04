module.exports = (sequelize, DataTypes) => {
  const RefreshToken = sequelize.define("refreshtoken", {
    token: {
      type: DataTypes.STRING,
    },
    expiryDate: {
      type: DataTypes.DATE,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
  });

  RefreshToken.verifyExpiration = (token) => {
    return token.expiryDate.getTime() < new Date().getTime();
  };

  return RefreshToken;
};