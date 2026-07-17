const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');

// Load Users Model
const User = require('../models/users.model');

module.exports = function (passport) {
  passport.use(
    // Use the Email Adress for the Username
    new LocalStrategy({ usernameField: 'email' }, (email, password, done) => {
      // Check if provided Email matches a Registered User Account
      User.findOne({
        email: email
      }).then(user => {
        if (!user) {
          return done(null, false, { message: 'No User Account with the provided Email has been found, Please Register' });
        }
        // Check if the entered Password matches the stored Password for the User Account
        bcrypt.compare(password, user.password, (err, isMatch) => {
          if (err) throw err;
          if (isMatch) {
            return done(null, user);
          } else {
            return done(null, false, { message: 'The Password you have entered is incorrect\n Please Try Again' });
          }
        });
      });
    })
  );

  passport.serializeUser(function (user, done) {
    done(null, user.id);
  });

  passport.deserializeUser(function (id, done) {
    User.findById(id, function (err, user) {
      done(err, user);
    });
  });
};