const bcrypt = require('bcryptjs');
const passport = require('passport');

// Load Users Model
const User = require('../models/users.model');

// Load HomePage
module.exports.showHomePage = (req, res) => {
    res.render("homePage");
}

// Load Register User
module.exports.showRegisterUserPage = (req, res) => {
    res.render("homePage");
}

// Load Reset User Account
module.exports.showResetUserAccountPage = (req, res) => {
    res.render("homePage");
}

// Try to Login User with the User information they provided
module.exports.loginUser = (req, res, next) => {
    passport.authenticate('local', {
        successRedirect: '/dashboard',
        failureRedirect: '/',
        failureFlash: true
    })(req, res, next);
}

// Logout Current User
module.exports.logoutUser = (req, res) => {
    req.logout(err => {
        if (err) {
            return res.status(500).send('Unable to log out');
        }
        req.flash('success_msg', 'You have been Logged Out');
        res.redirect('/');
    });
}

// Register a New User
module.exports.registerUserAccount = (req, res) => {
    const { fname, lname, email, password, confirmed_password, secret } = req.body;
    let errors = [];

    // Check Required Fields
    if (!fname || !lname || !email || !password || !confirmed_password || !secret) {
        errors.push({ msg: 'Please fill out all of the required fields' });
    }

    // Check Secret Pin
    if (isNaN(secret)) {
        errors.push({ msg: 'Pin should be an integer' });
    }

    // Check Secret Length
    if (secret.length != 4) {
        errors.push({ msg: 'Pin should be 4 digits long' });
    }

    // Check Passwords Match
    checkPasswordsMatch(password, confirmed_password, errors);

    // Check Password Length
    checkPasswordLength(password, errors);

    if (errors.length > 0) {
        res.render('homePage', {
            errors,
            fname,
            lname,
            email,
            secret,
            password,
            confirmed_password
        });
    } else {
        // Validation passed
        User.findOne({ email: email }).then(user => {
            if (user) {
                // User exists
                errors.push({ msg: "The Email address you entered is already in use" });
                res.render('homePage', {
                    errors,
                    fname,
                    lname,
                    email,
                });

            } else {
                const newUser = new User({
                    fname,
                    lname,
                    email,
                    password,
                    secret
                });
                var success_message = 'You have Successfully Registered... Redirecting to Login Page...';
                // Hash the Password
                hashPassword(newUser, newUser.password, req, res, success_message);
            }
        });

    }
}

// Reset User Account
module.exports.resetUserAccount = (req, res) => {
    const { email, password, confirmed_password, secret } = req.body;
    let errors = [];

    // Check required fields
    if (!email || !password || !confirmed_password || !secret) {
        errors.push({ msg: 'Please fill out all of the required fields' });
    }

    // Check Passwords match
    checkPasswordsMatch(password, confirmed_password, errors);

    // Check Password Length
    checkPasswordLength(password, errors);

    if (errors.length > 0) {
        res.render('homePage', {
            errors,
            email,
            password,
            confirmed_password
        });
    } else {
        // Validation passed
        User.findOne({ email: email }).then(user => {
            if (!user) {
                // User does not exist
                errors.push({ msg: "User Account with the Email you entered does not exist" });
                res.render('homePage', {
                    errors,
                    email
                });
            } else if (user.secret != secret) {
                // The Pin is incorrect
                errors.push({ msg: "The Pin you have entered does not match" });
                res.render('homePage', {
                    errors,
                    email
                });

            } else {
                const existing_user = user;
                var success_message = 'You Have Successfully Changed Your Password... Redirecting to Login Page...';
                // Hash the Password
                hashPassword(existing_user, password, req, res, success_message);
            }
        });
    }
}

function hashPassword(user, password, req, res, success_message) {
    bcrypt.genSalt(10, ((err, salt) => bcrypt.hash(password, salt, (err, hash) => {
        if (err)
            throw err;
        // Set the Users Password to the created hash
        user.password = hash;
        // Save user
        user.save()
            .then(user => {
                // Assign a success message to req.flash('success message')
                req.flash('success_msg', success_message);
                res.redirect('/');
            })
            .catch(err => console.log(err));
    })));
}

function checkPasswordLength(password, errors) {
    if (typeof password !== 'string' || password.length < 6) {
        errors.push({ msg: 'The Password should be at least 6 characters long' });
    }
}

function checkPasswordsMatch(password, confirmed_password, errors) {
    if (password !== confirmed_password) {
        errors.push({ msg: 'The Passwords you have entered do not match' });
    }
}
