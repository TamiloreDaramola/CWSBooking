const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './db/car-wash.sqlite', 
});

module.exports = sequelize;