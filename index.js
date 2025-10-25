// In index.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const sequelize = require('./db/connection');
const Service = require('./models/Service');
const Booking = require('./models/Booking'); 
const servicesRouter = require('./routes/services');
const bookingsRouter = require('./routes/bookings'); 

const app = express();
const PORT = 3001;


app.use(bodyParser.json());
app.use(express.json());


app.use(express.static('public'));


app.use('/api/services', servicesRouter);
app.use('/api/bookings', bookingsRouter);


async function startServer() {
  try {
    await sequelize.sync(); 
    console.log('Database synced successfully.');
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
}

startServer();