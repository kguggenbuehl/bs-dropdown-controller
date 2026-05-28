(() => {
    globalThis.helperJs.onReady((() => {

        // Toolbar initialisieren
        // Pro zusammenhängender Toolbar eine Instanz
        const bsToolbar = new BsDropdownController( dropdownItems = [
            {
                type: 'mobilenav',
                btn: '.js-hamburger',
                content: '.mobilenav__container',
                visible: false
            },
            {
                type: 'search',
                btn: '.js-searchform__toggle-btn',
                content: '.js-searchform__input-submit-container',
                visible: false
            },
            {
                type: 'dropdown-with-background',
                btn: '.js-languageswitch__btn',
                content: '.js-languageswitch__dropdown',
                visible: false
            }
        ], config = { mobileBreakpoint: 620});

        const bsDropdown = new BsDropdownController( dropdownItems = [
            {
                type: 'dropdown',
                btn: '.js-dropdown__btn--toplinks',
                content: '.js-dropdown__lst--toplinks',
                visible: false
            },
            {
                type: 'dropdown',
                btn: '.js-dropdown__btn--direktzugriff',
                content: '.js-dropdown__lst--direktzugriff',
                visible: false
            }
        ], config = { mobileBreakpoint: 620 });
    }));
})();

