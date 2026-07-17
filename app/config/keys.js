
module.exports = {
    // Docker Compose supplies MONGO_URI. The fallback keeps `npm start` useful
    // when MongoDB is running directly on the Mac.
    MongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/WikipediaAnalytics'
};
