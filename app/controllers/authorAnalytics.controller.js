// Load Revisions Model
const Revision = require('../models/revisions.model');

// Load Escaping Module (a security meassure for escaping user input)
var escapeRexExp = require('escape-string-regexp');


module.exports.showAuthorAnalyticsTimestamp = (req, res) => {
    authorName = req.query.authorName;
    articleTitle = req.query.articleTitle;

    // send authorName and ArticleTitle to get back the requested Timestamps
    Revision.findArticlesTimestamps(authorName, articleTitle, function (err, results) {
        if (err) {
            console.log(err);
        }
        else if (!results.length) {
            let errors = [];
            errors.push({ msg: "Could not find timestamps for Article '" + articleTitle + "' in the 'revisions' database!" });
            res.render('noResultsFound.ejs', { authorName: authorName, errors });
        }
        else {
            // render page and pass on the variables
            res.render('authorAnalyticsTimestamp.ejs', { authorName: authorName, timestampObject: results });
        }
    })
}

module.exports.showAuthorAnalytics = (req, res) => {
    authorName = req.query.authorName;

    // error handling in case the user clicked on search before entering an Author name 
    if (authorName == "") {

        let errors = [];
        errors.push({ msg: "Please enter an Author Name before clicking Search!" });
        res.render('noResultsFound.ejs', { errors: errors });

    }
    else {

        // send authorName to get back the requested 'articleTitles' and 'numOfEdits' for the Author
        Revision.findArticlesByAuthor(authorName, function (err, results) {
            if (err) {
                console.log(err);
            }
            else if (!results.length) {
                let errors = [];
                errors.push({ msg: "Could not find Author '" + authorName + "' in the 'revisions' database!" });
                res.render('noResultsFound.ejs', { authorName: authorName, errors });
            }
            else {
                // render page and pass on the variables
                res.render('authorAnalytics.ejs', { authorAnalyticsResults: results, authorName: authorName });
            }
        })
    }
};

module.exports.showAuthorAutoComplete = (req, res) => {
    // escape regex expression before assigning it to a variable
    authorName = escapeRexExp(req.query.term);
    

    // send incomplete authorName to get back 5 autocomplete suggestions for author names
    Revision.findAuthorAutoComplete(authorName, function (err, results) {
        if (err) {
            console.log(err);
        }
        res.send(results);
    })
};