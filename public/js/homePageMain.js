$(document).ready(function () {

    // listen to clicks for 1 of the 3 Modals that handle user login and registration
    $('.userAccountModalLinks').on('click', function (e) {
        // construct the modalID of the link that was clicked
        var modalID = '#' + $(this).attr('id') + 'Modal';
        // show the modal after the link was clicked
        $(modalID).modal('show');
        // store in local storage that the modal was displayed on screen, it might be required to be displayed again after a page refresh or URL redirect
        localStorage.setItem('openModal', modalID);
    })

    // get from local storage the count for any of the 3 available modals
    var modalId = localStorage.getItem('openModal');
    // if there is a count for a modal it means it should be displayed again
    if (modalId != null) {
        // show the particular modal again once the page refreshes, which could occur after the form is sent to the server or from a URL redirect
        $(modalId).modal("show");
        // if <div id='Dashboard' exists, it means the login was successful (upon successful login the user will see the Dashboard Page) and hence remove the counter for whether to display 'Sign In' modal again upond refresh or URL redirect
        if ($('#Dashboard').length) {
            localStorage.removeItem('openModal');
        }
    }

    // when the user logs out set a count for the 'Sign In' Modal in localstorage so that upon URL redirect to the homePage the 'Sign In' Modal is shown again including the alert that the User has been logged out
    if ($('#logoutButton').on('click', function () {
        localStorage.setItem('openModal', '#signInModal')
    }));

    // if registering a user or resetting a users password was successful than redirect the user to the 'Sign In' Modal 
    if (($('.alert-success').length) && ((modalId == '#registerUserModal') || (modalId == '#resetPasswordModal'))) {
        // set 3second delay for when the URL redirect occurs
        var delay = 3000;
        setTimeout(function () { window.location = '/'; }, delay);
        // remove the current modal that was open from local storage and put the 'Sign In' Modal into storage, so that upon refresh and URL redirect the 'Sign In' Modal will be displayed
        localStorage.removeItem('openModal');
        localStorage.setItem('openModal', '#signInModal')
    }

    // when the user clicks on the top right 'X' button to close a modal, then also remove the counter and remove the alerts that were displayed
    $('.userAccountModals').on('hide.bs.modal', function (e) {
        localStorage.removeItem('openModal');
        $(".alert-success").hide();
        $(".alert-danger").hide();
    })
})

