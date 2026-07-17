// Load Revisions Model
const Revision = require('../models/revisions.model');

//main page - initial page after users logging in
module.exports.showDashboard = function (req, res) {
  var fname = req.user.fname;
  Revision.countArticles(function(err, result){
      if (err){
         console.log("Query error!");
      }else{
         // get the count of the distinct values ie. the number of articles
         var articleCount = result.length;
         res.render('dashboard.ejs',{articleCount: articleCount, fname: fname});
      }
  })
}

//main page with selected number of articles for overall analytics
module.exports.revisions = function(req, res) {
  //check if user has inputted the number of articles to be displayed
  if (req.query.numOfArticles){
    var limit = parseInt(req.query.numOfArticles);
  } else {
    var limit = 2;
  }

  //promise is used to wait for both results before continuing
  Promise.all([
    // top articles with the highest number of revisions and their number of revisions
    Revision.maxRevision(limit),
    // top articles with the lowest number of revisions and their number of revisions
    Revision.minRevision(limit)
  ]).then(results => {
      const [query1,query2] = results;
      var revisionResults = new Object();
      var maxRevisionNames = new Array();
      var maxRevisionCount = new Array();
      var minRevisionNames = new Array();
      var minRevisionCount = new Array();

      for (var i=0; i<query1.length; i++){
        maxRevisionNames.push(query1[i]._id.title);
        maxRevisionCount.push(query1[i].count);
        minRevisionNames.push(query2[i]._id.title);
        minRevisionCount.push(query2[i].count);
      }
      revisionResults.maxRevisionNames = maxRevisionNames;
      revisionResults.maxRevisionCount = maxRevisionCount;
      revisionResults.minRevisionNames = minRevisionNames;
      revisionResults.minRevisionCount = minRevisionCount;

      res.render('overallAnalyticsRevisionAjax.ejs',{revisionResults: revisionResults,
                                                    limit: limit});

   }).catch(error => console.log("Error in waiting for promise.all:" + error))
}  

module.exports.editors = function(req, res) {
    // check if user has inputted the number of articles to be displayed
    if (req.query.numOfArticles){
      var limit = parseInt(req.query.numOfArticles);
    } else {
      var limit = 2;
    }

    Revision.groupOfEditors(function(err, result){
      if (err){
         console.log("Query error!");
      }else{
        // parse bots.txt file
        var fs = require("fs"); 
        var botsTextFile = fs.readFileSync("./public/data/bots.txt").toString('utf-8');
        var botsNameArray = botsTextFile.split("\r\n");

        // remove names from bots.txt from userNamesArr
        for (var i=0; i < result.length; i++){
          var userNamesArr = result[i].userNames;
          for (var j=0; j < userNamesArr.length; j++){
            var username = userNamesArr[j];
            for (var k=0; k<botsNameArray.length; k++){
              var botname = botsNameArray[k];
              if (username == botname){
                // removes 1 element at index j
                userNamesArr.splice(j, 1); 
                break;
              } 
            }  
          }  
        }

        var titleWithRegisteredUserCountResults = new Object();
        var largestGroupOfEditors = new Array();
        var smallestGroupOfEditors = new Array();

        for (var i=0; i < result.length; i++){
          var articleName = result[i]._id.title;
          var editorNumCount = result[i].userNames.length;
          largestGroupOfEditors.push([articleName, editorNumCount]);
          smallestGroupOfEditors.push([articleName, editorNumCount]);
        }  

        // sort based on editorNumCount
        smallestGroupOfEditors.sort(function(a, b) {
          return a[1] - b[1];
        });

        largestGroupOfEditors.sort(function(a, b) {
          return b[1] - a[1];
        });

        // apply limit to array
        var smallestGroupOfEditorsWithLimit = smallestGroupOfEditors.slice(0, limit);
        var largestGroupOfEditorsWithLimit = largestGroupOfEditors.slice(0, limit);

        titleWithRegisteredUserCountResults.largestGroupOfEditorsWithLimit = largestGroupOfEditorsWithLimit;
        titleWithRegisteredUserCountResults.smallestGroupOfEditorsWithLimit = smallestGroupOfEditorsWithLimit;

         res.render('overallAnalyticsEditorAjax.ejs',{titleWithRegisteredUserCountResults: titleWithRegisteredUserCountResults,
                                                      limit: limit});
      }
  })
}  

module.exports.history = function(req, res) {
  //check if user has inputted the number of articles to be displayed
  if (req.query.numOfArticles) {
    var limit = parseInt(req.query.numOfArticles);
  } else {
    var limit = 2;
  }

  var currentDate = new Date();
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  function dayDiffBetweenDates(timestamp, currDate) {
    var timestampString = timestamp;
    var timestampYear = timestampString.slice(0, 4);
    var timestampMonth = timestampString.slice(5, 7);
    var timestampDay = timestampString.slice(8, 10);
    // getMonth()+1 because for month, it starts at 0
    const utc1 = Date.UTC(currDate.getFullYear(), currDate.getMonth() + 1, currDate.getDate());
    const utc2 = Date.UTC(timestampYear, timestampMonth, timestampDay);

    return Math.floor((utc1 - utc2) / millisecondsPerDay);
  }

  var historyResults = new Object();
  //the top longest history articles
  var longestArticleNames = new Array();
  var longestDaysInAge = new Array();
  //the top shortest history articles
  var shortestArticleNames = new Array();
  var shortestDaysInAge = new Array();

  //promise is used to wait for both results before continuing
  Promise.all([
    // top articles with the longest history (measured by age) and their age (in days)
    Revision.longestHistory(limit),
    // top articles with the shortest history (measured by age) and their age (in days)
    Revision.shortestHistory(limit)
  ]).then(results => {
      const [query1,query2] = results;
      var day;

      for (var i=0; i < query1.length; i++){
        longestArticleNames.push(query1[i]._id.title);
        shortestArticleNames.push(query2[i]._id.title);
        day = dayDiffBetweenDates(query1[i].timestamp, currentDate);
        longestDaysInAge.push(day);
        day = dayDiffBetweenDates(query2[i].timestamp, currentDate);
        shortestDaysInAge.push(day);
      }

      historyResults.longestArticleNames = longestArticleNames;
      historyResults.longestDaysInAge = longestDaysInAge;

      historyResults.shortestArticleNames = shortestArticleNames;
      historyResults.shortestDaysInAge = shortestDaysInAge;

      res.render('overallAnalyticsHistoryAjax.ejs',{historyResults: historyResults,
                                                     limit: limit});

  }).catch(error => console.log("Error in waiting for promise.all:" + error))
}
