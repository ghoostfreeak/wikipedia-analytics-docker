// Load Mongoose Module
const mongoose = require('mongoose');

// Load the Key Module and URI to Connect to our database Cloud Database
const db = require('../config/keys').MongoURI;

mongoose.set('strictQuery', true);

// Connect to MongoDB
mongoose.connect(db)
    .then(() => console.log('mongodb connected'))
    .catch(err => console.error('mongodb connection failed:', err));

module.exports = mongoose;
