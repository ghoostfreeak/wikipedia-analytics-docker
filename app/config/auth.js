// Check if User is Authenticated
module.exports = {
    ensureAuthenticated: function (req, res, next) {
        if (req.isAuthenticated()) {
            return next();
        }
        req.flash('error_msg', 'Please Login or Create a new User Account');
        res.redirect('/');
    }
};


