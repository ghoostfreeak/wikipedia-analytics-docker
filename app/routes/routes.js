const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../config/auth');

// Load Controllers
const individualAnalyticsController = require('../controllers/individualAnalytics.controller');
const homePageController = require('../controllers/homePage.controller');
const overallAnalyticsController = require('../controllers/overallAnalytics.controller');
const authorAnalyticsController = require('../controllers/authorAnalytics.controller');

// HomePage
router.get('/', homePageController.showHomePage);

// Dashboard 
router.get('/dashboard', ensureAuthenticated, overallAnalyticsController.showDashboard);

// Overall Analytics
router.get('/overallanalytics/history', ensureAuthenticated, overallAnalyticsController.history);
router.get('/overallanalytics/revisions', ensureAuthenticated, overallAnalyticsController.revisions);
router.get('/overallanalytics/editors', ensureAuthenticated, overallAnalyticsController.editors);

// Individual Analytics
// Get all title from document
router.get('/alltitle', ensureAuthenticated, individualAnalyticsController.allTitle);
// Sarch details of the data
router.get('/detailsid', ensureAuthenticated, individualAnalyticsController.findDetails);
// Get Data for table
router.get('/getyearly',ensureAuthenticated,individualAnalyticsController.yearlyRevisionDistribution);
// Get top 5 register user chart
router.get('/gettop5', ensureAuthenticated, individualAnalyticsController.getTop5UserDistributionData);
// get data for overall chart
router.get('/getOverallData',ensureAuthenticated,individualAnalyticsController.overallRevisionDistribution);

// Author Analytics
router.get('/dashboard/authorAutoComplete', ensureAuthenticated, authorAnalyticsController.showAuthorAutoComplete);
router.get('/dashboard/authorAnalytics', ensureAuthenticated, authorAnalyticsController.showAuthorAnalytics);
router.get('/dashboard/authorAnalytics/timestamp', ensureAuthenticated, authorAnalyticsController.showAuthorAnalyticsTimestamp);

// Register User 
router.get('/register', homePageController.showRegisterUserPage);

// Register User Handle
router.post('/register', homePageController.registerUserAccount);

// Reset Password 
router.get('/reset', homePageController.showResetUserAccountPage);

// Reset Password Handle
router.post('/reset', homePageController.resetUserAccount);

// Login Handle
router.post('/', homePageController.loginUser);

// Logout Handle
router.get('/logout', homePageController.logoutUser);

module.exports = router;


