var mongoose = require('./db');

// set up database schema
var revSchema = new mongoose.Schema({
    revid: Number,
    parentid: Number,
    minor: Boolean,
    user: String,
    anon: Boolean,
    userid: Number,
    timestamp: String,
    size: Number,
    sha1: String,
    parsedcomment: String,
    title: String
});

// set up indexes
revSchema.index({ revid: 1 }, { unique: true });
revSchema.index({ user: 1 });
revSchema.index({ title: 1 });
revSchema.index({ userid: 1 });
revSchema.index({ timestamp: 1 });
revSchema.index({ user: 1, title: 1 });
revSchema.index({ user: 1, title: 1, timestamp: 1 });


// find authorName suggestions by matching user with incomplete authorName, then group userIds together to find only uniqueIds and users, and then send back 5 unique user suggestions
revSchema.statics.findAuthorAutoComplete = function (authorName, callback) {
    return this.aggregate([{ '$match': { 'user': { "$regex": authorName, "$options": 'g' } } },
    { '$group': { '_id': "$userid", 'uniqueUsers': { '$addToSet': "$user" } } },
    { '$sort': { 'userid': 1, 'uniqueUsers': 1 } },
    { '$project': { '_id': 0 } }
    ])
        .limit(5)
        .exec(callback)


}

// find Article Titles and number of edits given an authorName
revSchema.statics.findArticlesByAuthor = function (authorName, callback) {
    return this.aggregate([{ '$match': { 'user': authorName } },
    { '$group': { '_id': "$title", 'numOfEdits': { $sum: 1 } } },
    { '$sort': { 'numOfEdits': -1 } },
    ])
        .exec(callback)


}

// find the Articles Timestamps based on authorName and articleTitle
revSchema.statics.findArticlesTimestamps = function (authorName, articleTitle, callback) {
    return this.aggregate([{ '$match': { 'user': authorName, 'title': articleTitle } },
    { '$project': { 'timestamp': 1 } },
    ])
        .exec(callback)


}

revSchema.statics.countArticles = function (callback) {
    return this.aggregate([{
        $group: {
            _id: { title: "$title" },
            count: { $sum: 1 },
            //  uniqueIds: { $addToSet: "$_id" }
        }
    }])
        .exec(callback)
}

// callback is not executed in the static methods here so we can return the
// results of the queries altogether
//query 1
revSchema.statics.maxRevision = function (limit) {
    return this.aggregate([{
        $group: {
            _id: { title: "$title" },
            count: { $sum: 1 }
        }
    }])
        .sort({ count: -1 })
        .limit(limit)
}

//query 2
revSchema.statics.minRevision = function (limit) {
    return this.aggregate([{
        $group: {
            _id: { title: "$title" },
            count: { $sum: 1 }
        }
    }])
        .sort({ count: 1 })
        .limit(limit)
}

//query 3, 4
revSchema.statics.groupOfEditors = function (callback) {
    return this.aggregate([{ $match: { anon: { $exists: false } } },
    {
        $group: {
            _id: { title: "$title" },
            userNames: { $addToSet: "$user" }
        }
    },
    { "$unwind": "$userNames" },
    { "$sort": { "userNames": 1 } },
    {
        "$group": {
            _id: { title: "$_id.title" },
            "userNames": { "$push": "$userNames" },
        }
    }
    ])
        .exec(callback)
}

//query 5
revSchema.statics.longestHistory = function (limit) {
    return this.aggregate([{
        $group: {
            _id: { title: "$title" },
            timestamp: { $min: "$timestamp" }
        }
    }
    ])
        .sort({ timestamp: 1 })
        .limit(limit)
}

//query 6
revSchema.statics.shortestHistory = function (limit) {
    return this.aggregate([{
        $group: {
            _id: { title: "$title" },
            timestamp: { $max: "$timestamp" }
        }
    }
    ])
        .sort({ timestamp: -1 })
        .limit(limit)
}


var Revision = mongoose.model('Revision', revSchema, 'revisions');

// error handling when creating indexes
Revision.on('index', function (err) {
    if (err) {

        console.error(err);
    }
})

module.exports = Revision;
