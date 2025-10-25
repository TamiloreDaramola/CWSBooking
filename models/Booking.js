const { DataTypes } = require('sequelize');
const sequelize = require('../db/connection');
const Service = require('./Service'); 

const Booking = sequelize.define('Booking', {
  customerName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  vehicleType: { // <-- New vehicleType column
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: { 
    type: DataTypes.STRING,
    allowNull: false,
  },
  bookingDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  bookingTime: {
    type: DataTypes.TIME,
    allowNull: false,
  },
});

Booking.belongsTo(Service);

module.exports = Booking;