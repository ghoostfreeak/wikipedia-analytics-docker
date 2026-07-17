/**
 *  The file to start a server
 */

const express = require('express');
const path = require('path');

const routes = require('./app/routes/routes');

const flash = require('connect-flash');
const session = require('express-session');
const passport = require('passport');
const mongoose = require('./app/models/db');

// Passport configuration
require('./app/config/passport')(passport);

const app = express();

// Set the path for where to find the views
app.set('views', path.join(__dirname, '/app/views'));

// Set the View Engine
app.set('view engine', 'ejs');

// public Image, JSON Data
app.use(express.static(path.join(__dirname, '/public')));

// Bodyparser
app.use(express.urlencoded({ extended: false }));

// Express Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'local-development-only-change-me',
    resave: false,
    saveUninitialized: false,
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());


// Connect flash, every req variable will have req.flash object
app.use(flash());

// Global vars, custom middleware, use session and flash to display messages and placed in res local 
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    next();
});

// Routes
app.get('/health', (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;
    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? 'ok' : 'unavailable',
        database: databaseConnected ? 'connected' : 'disconnected'
    });
});

app.use('/', routes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server started on port ${PORT}`));

module.exports = app;
