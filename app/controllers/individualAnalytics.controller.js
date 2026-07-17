const fetch = require('node-fetch');
// Load Revisions Model
const Revision = require('../models/revisions.model');

module.exports.allTitle = async (req, res) => {

  let title = await Revision.find().distinct('title');
  res.send(title);
  // Revision.find().distinct('title').then(data=>{
  // res.send(data);
  // }).catch(err=>console.log(err));
};
module.exports.findDetails = (req, res) => {
  //getting search query
  let search = req.query.search;
  getJsonData(search).then(result => {
    res.send(result);

  });
};
module.exports.getTop5UserDistributionData = async (req, res) => {
  let title = req.query.search;
  let name = req.query.registeredName;
  let data = await Revision.aggregate
    (
      [{ $match: { title: title, user: name } },
      {
        $group:
        {
          _id: { $year: { $convert: { input: "$timestamp", to: "date" } } },
          totalDocument: { $sum: 1 }
        }

      }
      ]
    );
  res.send(data);
};
module.exports.yearlyRevisionDistribution = async (req, res) => {
  let search = req.query.search;
  let startDate = req.query.startDate;
  let endDate = req.query.endDate;
  let textUrl1 = 'http://localhost:5000/data/bots.txt';
  let textUrl2 = 'http://localhost:5000/data/administrators.txt';
  let storedTextBots = await fetch(textUrl1);
  storedTextBots = await storedTextBots.text();
  let storedTextAdministrators = await fetch(textUrl2);
  storedTextAdministrators = await storedTextAdministrators.text();

  let yearlyRevisionData = await Revision.aggregate(
    [
      {
        $match: {
          title: search,
          "$expr": {
            "$and": [
              {
                "$gte": [
                  { "$dateFromString": { "dateString": "$timestamp" } },
                  new Date(startDate)
                ]
              },
              {
                "$lte": [
                  { "$dateFromString": { "dateString": "$timestamp" } },
                  new Date(endDate)
                ]
              }
            ]
          }
        }
      },
      {
        $project:
        {
          name: "$user",
          year: { $year: { $convert: { input: "$timestamp", to: "date" } } },
          month: { $month: { $convert: { input: "$timestamp", to: "date" } } },
          anon: { "$gt": ["$anon", null] }
        }
      }
    ]

  );
  // 1st array is for regular user
  // 2nd array is for administrator
  // 3rd array is for bots
  // 4th array is for anon
  let data = {};
  for (var i = 0; i < yearlyRevisionData.length; i++) {
    let name = yearlyRevisionData[i].name;
    let year = yearlyRevisionData[i].year;
    if (!(year.toString() in data)) {
      let keyName = year.toString();
      data[keyName] = [0, 0, 0, 0];
    }
    if (year.toString() in data) {
      if (storedTextBots.includes(name)) {
        let numTB = data[year.toString()][2];
        numTB = numTB + 1;
        data[year.toString()][2] = numTB;
      } else if (storedTextAdministrators.includes(name)) {
        let numTB = data[year.toString()][1];
        numTB = numTB + 1;
        data[year.toString()][1] = numTB;
      } else if (yearlyRevisionData[i].anon == true) {
        let numTB = data[year.toString()][3];
        numTB = numTB + 1;
        data[year.toString()][3] = numTB;
      }
      else {
        let numTB = data[year.toString()][0];
        numTB = numTB + 1;
        data[year.toString()][0] = numTB;
      }
    }
  }

  res.send(data);
};
module.exports.overallRevisionDistribution = async (req, res) => {
  let textUrl1 = 'http://localhost:5000/data/bots.txt';
  let textUrl2 = 'http://localhost:5000/data/administrators.txt';
  let storedTextBots = await fetch(textUrl1);
  storedTextBots = await storedTextBots.text();
  let storedTextAdministrators = await fetch(textUrl2);
  storedTextAdministrators = await storedTextAdministrators.text();

  let yearlyRevisionData = await Revision.aggregate(
    [
      {
        $match: { _id : {$exists: true}
        }
      },
      {
        $project:
        {
          name: "$user",
          year: { $year: { $convert: { input: "$timestamp", to: "date" } } },
          month: { $month: { $convert: { input: "$timestamp", to: "date" } } },
          anon: { "$gt": ["$anon", null] }
        }
      }
    ]

  );
  // 1st array is for regular user
  // 2nd array is for administrator
  // 3rd array is for bots
  // 4th array is for anon
  let data = {};
  for (var i = 0; i < yearlyRevisionData.length; i++) {
    let name = yearlyRevisionData[i].name;
    let year = yearlyRevisionData[i].year;
    if (!(year.toString() in data)) {
      let keyName = year.toString();
      data[keyName] = [0, 0, 0, 0];
    }
    if (year.toString() in data) {
      if (storedTextBots.includes(name)) {
        let numTB = data[year.toString()][2];
        numTB = numTB + 1;
        data[year.toString()][2] = numTB;
      } else if (storedTextAdministrators.includes(name)) {
        let numTB = data[year.toString()][1];
        numTB = numTB + 1;
        data[year.toString()][1] = numTB;
      } else if (yearlyRevisionData[i].anon == true) {
        let numTB = data[year.toString()][3];
        numTB = numTB + 1;
        data[year.toString()][3] = numTB;
      }
      else {
        let numTB = data[year.toString()][0];
        numTB = numTB + 1;
        data[year.toString()][0] = numTB;
      }
    }
  }

  res.send(data);
};
const getJsonData = async (search) => {

  //news from reddit
  let red0 = await getNews(search, 'a');
  let red1 = await getNews(search, 'b');
  //getting user .textdata
  let storedTextBots;
  let storedTextAdministrators;
  //revision
  let totalRevision = await Revision.count({ title: search });
        //updating database
        let result;
        let lastUpdateFromWikipedia;
        let wikiData = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=revisions&titles=${search}&rvprop=ids|flags|timestamp|userid|user|size|comment|tags&rvlimit=200`);
        let wiki = await wikiData.json();
        let firstKey=Object.keys(wiki.query.pages)[0];
        let totalUpdate=0;
        if( wiki.query.pages[firstKey].ns == -1){
        result= 'Updates not found';
        }else 
        {
          let data = await Revision.find({ title: search }).sort({ timestamp: -1 }).limit(1);
          let databaseLastDate = data[0].timestamp;
          databaseLastDate = new Date(databaseLastDate);
          firstKey=Object.keys(wiki.query.pages)[0];
          lastUpdateFromWikipedia = new Date(wiki.query.pages[firstKey].revisions[0].timestamp);
          lastUpdateFromWikipedia = lastUpdateFromWikipedia.setDate(lastUpdateFromWikipedia.getDate()-1);
          lastUpdateFromWikipedia = new Date(lastUpdateFromWikipedia);
                          if(lastUpdateFromWikipedia>databaseLastDate){
                            
                              for(var i = 0; i<wiki.query.pages[firstKey].revisions.length;i++){
                                let revId =wiki.query.pages[firstKey].revisions[i].revid;
                                let revUsername=wiki.query.pages[firstKey].revisions[i].user;
                                let revUserId=wiki.query.pages[firstKey].revisions[i].userid;
                                let revTimeStamp=wiki.query.pages[firstKey].revisions[i].timestamp;
                                let revSize=wiki.query.pages[firstKey].revisions[i].size;
                                let revComment=wiki.query.pages[firstKey].revisions[i].comment;
                                await Revision.findOne({revid:revId}).then((rev)=>
                                {
                                  if(!rev){
                                    let newRevision = new Revision({
                                      revid: revId,
                                      user: revUsername,
                                      userid: revUserId,
                                      timestamp: revTimeStamp,
                                      size: revSize,
                                      parsedcomment: revComment,
                                      title: search});
                                      newRevision.save(function (err) {
                                        if (err) {console.log(err);}
                                      });
                                      console.log('updating database');
                                      totalUpdate=totalUpdate+1;
                                      // result='last revisions: (' +databaseLastDate+ '), updating now..' ;
                                    }else{
                                      // result='database is up to date ('+lastUpdateFromWikipedia+')';
                                      // console.log(rev);
                                    }
                                });
                            }
                            result='last revisions: (' +databaseLastDate+ '), total update:'+totalUpdate ;
                          }else {result='database is up to date '+lastUpdateFromWikipedia;}
        }

  let textUrl1 = 'http://localhost:5000/data/bots.txt';
  let textUrl2 = 'http://localhost:5000/data/administrators.txt';
  fetch(textUrl1).then(function (response) {
    response.text().then(function (text) {
      storedTextBots = text;
    });
  });
  fetch(textUrl2).then(function (response) {
    response.text().then(function (text) {
      storedTextAdministrators = text;
    });
  });

  // Getting data from revision
  var numberOfEdits =
    [
      { '$match': { title: search, anon: { $exists: false } } },
      { '$group': { '_id': "$user", 'numOfEdits': { $sum: 1 } } },
      { '$sort': { numOfEdits: -1 } },
      { '$limit': 20 }
    ];

  //users with the most revisions
  let top20User = await Revision.aggregate(numberOfEdits);
  let top5Registered = [];
  //getting top 5 regular users that is not part of administrator or bots
  for (var i = 0; i < top20User.length; i++) {
    if (top5Registered.length < 5) {
      var nameToCheck = Object.values(top20User[i])[0];
      if (!storedTextBots.includes(nameToCheck) && !storedTextAdministrators.includes(nameToCheck)) {
        top5Registered.push(top20User[i]);
      }
    }
  }

  //Get the oldest Date for chart
  let oldestData = await Revision.find({ title: search }).sort({ timestamp: 1 }).limit(1);
  let oldestDate = oldestData[0].timestamp.split('T')[0];

  let jsonOBJ;
  var jsonText = `{"title": "${search}", 
      "revision":"${totalRevision}"}`;

  try { jsonOBJ = JSON.parse(jsonText); }
  catch (err) { console.log(err); }
  jsonOBJ.lastUpdate=result;
  for (var l = 0; l < red0.length; l++) {

    var x = 'News' + l;
    jsonOBJ[x] = [Object.values(red0)[l], Object.values(red1)[l]];
  }

  jsonOBJ.top5 = [];
  for (var v = 0; v < top5Registered.length; v++) {
    var newEntry = [Object.values(top5Registered[v])[0], Object.values(top5Registered[v])[1]];
    jsonOBJ.top5.push(newEntry);
  }
  jsonOBJ.oldestDate = oldestDate;

  return jsonOBJ;
};
async function getNews(search, result) {
  //a for title
  //b for link

  try {
    let response = await fetch('https://api.reddit.com/r/news/search/?q=' + search + '&sort=top&limit=3');
    let res = await response.json();
    var news = [];
    if (result == 'a') {
      if (res.data.dist != 0) {
        var newslength = res.data.dist;
        for (var i = 0; i < newslength; i++) {
          news.push(res.data.children[i].data.title);
        }
      } else if (res.data.dist == 0) {
        news.push("Sorry! we can't find the topic that you are looking for");
      }
    } else if (result == 'b') {
      if (res.data.dist != 0) {
        var newslength = res.data.dist;
        for (var i = 0; i < newslength; i++) {
          news.push(res.data.children[i].data.url);
        }
      } else if (res.data.dist == 0) {
        news.push("#");
      }
    }
    return Promise.resolve(news);
  } catch (err) {
    console.log(err);
  }

}



