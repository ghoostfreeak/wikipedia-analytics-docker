$(document).ready(function () {

    // hide and show the appropriate divs when the page loads, overall analytics should be shown when the user logs in + the other 2 analytics should be hidden
    $('#empty-page-analytics').hide();
    $('#overall-btn-analytics').show();
    $('#individual-btn-analytics').hide();
    $('#author-btn-analytics').hide();
    $('#alert_for_individualQuery').hide();
    // all 3 analytics buttons have the class .analytcsBtn and so are listening for clicks
    $('.analyticsBtn').on('click', function (e) {
        // construct the ID of the div that needs to be displayed based on which button was clicked
        var clickedAnalyticsDivsID = '#' + $(this).attr('id') + '-analytics';
        var notClickedAnalyticsDivsID = [];
        // get all 3 .analyticsBtn class divs into the div variable
        var divs = $(".analyticsBtn");
        var temp;
        var count = 0;
        // after having the clicked on analytics div id constructed and in a variable now the 2 analytics divs that need to be hidden (which were not clicked on) will be determined
        for (var i = 0; i < 3; i++) {
            // construct the ID of all the 3 analytics divs based on the buttons id + appending '-analytics' to it
            temp = '#' + $(divs[i]).attr('id') + '-analytics';
            // if temp == to the div that needs to be displayed (was clicked on) then continue / skip, do nothing
            if (temp == clickedAnalyticsDivsID) {
                continue;
            }
            else {
                // put the currently constructed div id into the notClickedAnalyticsDivsID,
                notClickedAnalyticsDivsID[count] = temp;
                count++;
            }
        }
        // if the analytics div was already shown when the user clicked the button, then the div should be hidden
        if ($(clickedAnalyticsDivsID).is(':visible')) {
            $(clickedAnalyticsDivsID).hide();
        } else {
            // show the div that was clicked on and hide the other 2 + hide the 'empty page analytics view'
            $(clickedAnalyticsDivsID).show();
            $(notClickedAnalyticsDivsID[0]).hide();
            $(notClickedAnalyticsDivsID[1]).hide();
            $('#empty-page-analytics').hide();
        }
        // if none of the 3 analytics views the user selected to display then show the 'empty page analytics' view to let the user know
        if ((!$(clickedAnalyticsDivsID).is(':visible')) && (!$(notClickedAnalyticsDivsID[0]).is(':visible')) && (!$(notClickedAnalyticsDivsID[1]).is(':visible'))) {
            $('#empty-page-analytics').show();
        }
    });

    // listen for clicks on the Author Analytics search button
    $('#authorSearchSubmitBtn').on('click', function (e) {
        // get the data the user typed into the searchbox
        var parameters = { authorName: $('#searchBarAuthorName').val() };
        // asynchronous request for the data
        $.get("dashboard/authorAnalytics", parameters, function (result) {
            // load the response into the div with the id #contentArea
            $('#contentArea').html(result);
        });
    });

    // // listen for clicks for the articles listed on the Author Analytics output table, uses dynamic binding
    $('#contentArea').on('click', '.authorAnalyticsArticleLinks', function (e) {
        // construct the authors name and article title from the id and name fields
        var parameters = { authorName: $(this).attr('name'), articleTitle: $(this).attr('id') };
        // asynchronous request for the data
        $.get("dashboard/authorAnalytics/timestamp", parameters, function (result) {
            // load the response into the div with the id #contentArea
            $('#contentArea').html(result);
        });
    });

    $(function () {
        // when a user starts entering into the searchbar show autocomplete suggestions
        $("#searchBarAuthorName").autocomplete({
            // source for the data is the mongodb database, so a request is sent
            source: function (req, res) {
                // use ajax to get the data asyncronously
                $.ajax({
                    data: req,
                    type: "GET",
                    url: "/dashboard/authorAutoComplete",
                    success: function (data) {
                        // map the returned data to the label field for the autocomplete menu
                        res($.map(data, function (el) {
                            return {
                                label: el.uniqueUsers[0],
                            };
                        }));
                    }
                });
            },
            // minimum of 3 charachters by the user are required before a request will be sent to get autocomplete suggestions
            minLength: 3,
        });
    });


    var parameters = { numOfArticles: $("#inputArticleNumberToDisplay").val() };

    $.get("overallanalytics/revisions", parameters, function (result) {
        $('#overallAnalyticsRevisionResults').html(result);
    });
    $.get("overallanalytics/editors", parameters, function (result) {
        $('#overallAnalyticsEditorResults').html(result);
    });
    $.get("overallanalytics/history", parameters, function (result) {
        $('#overallAnalyticsHistoryResults').html(result);
    });
    $("#displayButtonForArticles").click(function (e) {
        var userInput = Number($("#inputArticleNumberToDisplay").val());
        if (isNaN(userInput)) {
            alert('Input must not contain anything other than numbers.');
            return false;
        } else if (!Number.isInteger(userInput) || userInput < 0 || userInput == 0) {
            alert('You must input a positive integer.');
            return false;
        } else if (userInput > $("#articleCount").text()) {
            alert('You must input a positive integer within the indicated range.');
            return false;
        } else {
            var parameters = { numOfArticles: userInput };

            $.get("overallanalytics/revisions", parameters, function (result) {
                $('#overallAnalyticsRevisionResults').html(result);
            });
            $.get("overallanalytics/editors", parameters, function (result) {
                $('#overallAnalyticsEditorResults').html(result);
            });
            $.get("overallanalytics/history", parameters, function (result) {
                $('#overallAnalyticsHistoryResults').html(result);
            });
        }

    });
    $("#displayButtonForArticles").click(function (e) {
        var userInput = Number($("#inputArticleNumberToDisplay").val());
        if (isNaN(userInput)) {
            alert('Input must not contain anything other than numbers.');
            return false;
        } else if (!Number.isInteger(userInput) || userInput < 0 || userInput == 0) {
            alert('You must input a positive integer.');
            return false;
        } else if (userInput > $("#articleCount").text()) {
            alert('You must input a positive integer within the indicated range.');
            return false;
        } else {
            var parameters = { numOfArticles: userInput };

            $.get("overallanalytics/history", parameters, function (result) {
                $('#overallAnalyticsResults').html(result);
            });
        }

    });


    $('.collapse').on('shown.bs.collapse', function () {
        $("#createButton_overallChart_bar").trigger('click');
    })


    //Create Overall Bar Chart
    $.get("/getOverallData", function (res) {
        let lable = [];
        let regdata = [];
        let admindata = [];
        let botsdata = [];
        let anondata = [];
        let datasetsUser = [0, 0, 0, 0];
        $.each(res, function (key, val) {
            lable.push(key);
            regdata.push(val[0]);
            admindata.push(val[1]);
            botsdata.push(val[2]);
            anondata.push(val[3]);
            for (var l = 0; l < val.length; l++) {
                var numTp = datasetsUser[l];
                numTp = numTp + val[l]
                datasetsUser[l] = numTp;
            }
        });
        if (lable.length == 0) {
            alert('please wait for data to load');
        } else {
            $('#createButton_overallChart_bar').on('click', function (d) {
                d.preventDefault();
                //remove old chart
                document.getElementById("chart-wrap-overall").innerHTML = '&nbsp;';
                document.getElementById("chart-wrap-overall").innerHTML = '<canvas id="overall-chart"></canvas>';
                //create chart from obtained data
                let overallChart = document.getElementById("overall-chart").getContext("2d");
                let overallBarChart = new Chart(overallChart, {
                    type: 'bar',
                    data: {
                        labels: lable,
                        datasets:
                            [
                                {
                                    label: 'regularUser',
                                    data: regdata,
                                    backgroundColor: '#00FF7F'
                                },
                                {
                                    label: 'anonymous',
                                    data: anondata,
                                    backgroundColor: '#ffd700'
                                },
                                {
                                    label: 'administrator',
                                    data: admindata,
                                    backgroundColor: '#8B008B'
                                },
                                {
                                    label: 'bots',
                                    data: botsdata,
                                    backgroundColor: 'red'
                                }
                            ]
                    },
                    options: {
                        title: {
                            display: true,
                            text: 'Overall Chart'
                        }
                    }
                });
            });
            $('#createButton_overallChart_line').on('click', function (s) {
                s.preventDefault();
                //remove old chart
                document.getElementById("chart-wrap-overall").innerHTML = '&nbsp;';
                document.getElementById("chart-wrap-overall").innerHTML = '<canvas id="overall-chart"></canvas>';
                //create chart from obtained data
                let overallChart = document.getElementById("overall-chart").getContext("2d");
                let overallBarChart = new Chart(overallChart, {
                    type: 'line',
                    data: {
                        labels: lable,
                        datasets:
                            [
                                {
                                    label: 'regularUser',
                                    data: regdata,
                                    backgroundColor: 'blue'
                                },
                                {
                                    label: 'anonymous',
                                    data: anondata,
                                    backgroundColor: 'yellow'
                                },
                                {
                                    label: 'administrator',
                                    data: admindata,
                                    backgroundColor: 'pink'
                                },
                                {
                                    label: 'bots',
                                    data: botsdata,
                                    backgroundColor: 'red'
                                }
                            ]
                    },
                    options: {
                        title: {
                            display: true,
                            text: 'Overall Chart'
                        }
                    }
                });
            });
            $('#createButton_overallChart_pie').on('click', function (n) {

                $('#chartCollapse').addClass("collapsed");
                $('#chartCollapse').attr('aria-expanded', 'false');
                $('.collapse').removeClass("show");

                n.preventDefault();
                //remove old chart
                document.getElementById("chart-wrap-overall").innerHTML = '&nbsp;';
                document.getElementById("chart-wrap-overall").innerHTML = '<canvas id="overall-chart"></canvas>';
                //create chart
                let myChart = document.getElementById("overall-chart").getContext("2d");
                let pieDistributionChart = new Chart(myChart, {
                    type: 'pie',
                    data: {
                        datasets: [{
                            data: datasetsUser,
                            backgroundColor: ['yellow', 'red', 'pink', 'blue']
                        }],
                        labels: [
                            'regularUser',
                            'Administrator',
                            'bots',
                            'anonymous'
                        ]
                    },
                    options: {
                        title: {
                            display: true,
                            text: 'Overall Chart'
                        },
                        tooltips: {
                            callbacks: {
                                label: function (tooltipItem, data) {
                                    var dataset = data.datasets[tooltipItem.datasetIndex];
                                    var total = dataset.data.reduce(function (previousValue, currentValue, currentIndex, array) {
                                        return previousValue + currentValue;
                                    });
                                    var currentValue = dataset.data[tooltipItem.index];
                                    var percentage = Math.floor(((currentValue / total) * 100) + 0.5);
                                    return "total:" + currentValue + "/ " + percentage + "%";
                                }
                            }
                        }
                    }
                });
            });
        }

    });
    //Display all title for every article in the database
    $.get("/alltitle", function (data) {
        var items = [];
        $.each(data, function (key, val) {
            items.push("<li class='list-group-item'>" + "<a id='" + val + "' href='#anchorPoint-individualAnalytics'>" + val + "</a>" + "</li>");
        });
        $("<ul/>", {
            "class": "list-group",
            "style": "overflow-y:scroll; height: 350px; ",
            html: items.join("")
        }).appendTo("#data");
    });
    //Display Individual statistics from title that user selected 
    $('#data').on('click', 'a', function (e) {
        let query = e.target.id;
        $('#inputTitle_individualChart').val(query);
        $('#alert_for_individualQuery').alert('close');

        $.get("/detailsid?search=" + encodeURIComponent(query), function (res) {
            $('#result').html('');
            let item2 = [];
            $.each(res, function (key, val) {
                if (key == 'title') {
                    item2.push("<li class='list-group-item'>" + "<b>" + key + "</b>: <a id='" + val + "'> " + val + "</a>" + "</li>");
                }
                else if (key == 'revision') {
                    item2.push(`<li class='list-group-item'><b>total rev</b>:  
                        ${val}</li>`);
                }
                else if (key == 'lastUpdate') {
                    item2.push(`<li class='list-group-item'><b>last update</b>: ${val}</li>`);
                }
                else if (key.indexOf('New') >= 0) {
                    item2.push(`<li class='list-group-item'><b>news</b>:
                            <a href="${val[1]}">${val[0]}</a> </li>`);
                }
                else if (key == 'top5') {
                    item2.push(`<li class="list-group-item"><b> Top 5 regular users ranked by total revision: </b></li>`);
                    for (var i = 0; i < 5; i++) {
                        item2.push(`<li class="list-group-item"><a class="top5" href="#anchorPoint-individualAnalytics" id="${val[i][0]}"> <i>${val[i][0]}</i>:  ${val[i][1]}</a> </li>`);
                    }
                }
                else if (key == 'oldestDate') {
                    let minDate = val;
                    var now = new Date();
                    var day = ("0" + now.getDate()).slice(-2);
                    var month = ("0" + (now.getMonth() + 1)).slice(-2);
                    var today = now.getFullYear() + "-" + (month) + "-" + (day);
                    $('#startDateFilter_individualChart').attr({ 'min': minDate });
                    $('#startDateFilter_individualChart').val(minDate);
                    $('#endDateFilter_individualChart').attr({ 'placeholder': today });
                    $('#endDateFilter_individualChart').val(today);
                }
            });
            $("<ul/>", {
                "class": "list-group",
                "style": "overflow:scroll; height: 350px; ",
                html: item2.join("")
            }).appendTo("#result");

            //create top 5 chart
            $('a.top5').on('click', function (k) {
                k.preventDefault();
                let registeredUserName = $(this).attr('id');
                $.get("/gettop5?search=" + encodeURIComponent(query) + "&registeredName=" + encodeURIComponent(registeredUserName), function (res) {
                    let lable = [];
                    let data = [];
                    for (var z = 0; z < res.length; z++) {
                        lable.push(res[z]._id);
                        data.push(res[z].totalDocument);
                        console.log(res[z].totalDocument);
                    }
                    //remove old chart
                    document.getElementById("chart-wrap").innerHTML = '&nbsp;';
                    document.getElementById("chart-wrap").innerHTML = '<canvas id="individual-chart"></canvas>';
                    //create chart from obtained data
                    let myChart = document.getElementById("individual-chart").getContext("2d");
                    let topUserChart = new Chart(myChart, {
                        type: 'bar',
                        data: {
                            labels: lable,
                            datasets: [{
                                label: registeredUserName,
                                data: data,
                                backgroundColor: 'yellow'
                            }]
                        }
                    });
                });

            });
        });
    });
    $('#createButton_individualChart_bar').on('click', function (d) {
        d.preventDefault();
        let search = $('#inputTitle_individualChart').val();
        let startDate = $('#startDateFilter_individualChart').val();
        let endDate = $('#endDateFilter_individualChart').val();
        if (search == "") {
            $('#alert_for_individualQuery').show();
        } else {
            $('#alert_for_individualQuery').alert('close');
            $.get("/getyearly?search=" + encodeURIComponent(search) + "&startDate=" + encodeURIComponent(startDate) + "&endDate=" + encodeURIComponent(endDate), function (res) {
                let lable = [];
                let regdata = [];
                let admindata = [];
                let botsdata = [];
                let anondata = []
                $.each(res, function (key, val) {
                    lable.push(key);
                    regdata.push(val[0]);
                    admindata.push(val[1]);
                    botsdata.push(val[2]);
                    anondata.push(val[3]);
                });
                //remove old chart
                document.getElementById("chart-wrap").innerHTML = '&nbsp;';
                document.getElementById("chart-wrap").innerHTML = '<canvas id="individual-chart"></canvas>';
                //create chart from obtained data
                let myChart = document.getElementById("individual-chart").getContext("2d");
                let yearlyDistributionChart = new Chart(myChart, {
                    type: 'bar',
                    data: {
                        labels: lable,
                        datasets:
                            [
                                {
                                    label: 'regularUser',
                                    data: regdata,
                                    backgroundColor: '#00FF7F'
                                },
                                {
                                    label: 'anonymous',
                                    data: anondata,
                                    backgroundColor: '#ffd700'
                                },
                                {
                                    label: 'administrator',
                                    data: admindata,
                                    backgroundColor: '#8B008B'
                                },
                                {
                                    label: 'bots',
                                    data: botsdata,
                                    backgroundColor: 'red'
                                }
                            ]
                    },
                    options: {
                        title: {
                            display: true,
                            text: search
                        }
                    }
                });
            });
        }
    });
    $('#createButton_individualChart_pie').on('click', function (s) {
        s.preventDefault();
        let search = $('#inputTitle_individualChart').val();
        let startDate = $('#startDateFilter_individualChart').val();
        let endDate = $('#endDateFilter_individualChart').val();

        if (search == "") {
            $('#alert_for_individualQuery').show();
        } else {
            $('#alert_for_individualQuery').alert('close');
            $.get("/getyearly?search=" + encodeURIComponent(search) + "&startDate=" + encodeURIComponent(startDate) + "&endDate=" + encodeURIComponent(endDate), function (res) {
                let datasetsUser = [0, 0, 0, 0];
                $.each(res, function (key, val) {
                    for (var l = 0; l < val.length; l++) {
                        var numTp = datasetsUser[l];
                        numTp = numTp + val[l]
                        datasetsUser[l] = numTp;
                    }
                });
                //remove old chart
                document.getElementById("chart-wrap").innerHTML = '&nbsp;';
                document.getElementById("chart-wrap").innerHTML = '<canvas id="individual-chart"></canvas>';
                //create chart
                let myChart = document.getElementById("individual-chart").getContext("2d");
                let pieDistributionChart = new Chart(myChart, {
                    type: 'pie',
                    data: {
                        datasets: [{
                            data: datasetsUser,
                            backgroundColor: ['pink', 'red', 'yellow', 'blue']
                        }],
                        labels: [
                            'regularUser',
                            'Administrator',
                            'bots',
                            'anonymous'
                        ]
                    },
                    options: {
                        title: {
                            display: true,
                            text: search
                        },
                        tooltips: {
                            callbacks: {
                                label: function (tooltipItem, data) {
                                    var dataset = data.datasets[tooltipItem.datasetIndex];
                                    var total = dataset.data.reduce(function (previousValue, currentValue, currentIndex, array) {
                                        return previousValue + currentValue;
                                    });
                                    var currentValue = dataset.data[tooltipItem.index];
                                    var percentage = Math.floor(((currentValue / total) * 100) + 0.5);
                                    return "total:" + currentValue + "/ " + percentage + "%";
                                }
                            }
                        }

                    }
                });
            });
        }
    });
});
