'use strict';
import {BsToolbar} from './modules/BsToolbar-es6.js';

$(document).ready(function (e) {
    // Toolbar initialisieren
    // Pro zusammenhängender Toolbar eine Institution
    const bsToolbar = new BsToolbar([
        {btn: '.js-hamburger', content: '.mobilenav__container', visible: false, type: 'mobilenav'},
        {btn: '.js-searchform__toggle-btn', content: '.js-searchform__input-submit-container', visible: false, type: 'search'}
    ]);
    const bsDropdown = new BsToolbar([
        {btn: '.js-dropdown__btn--toplinks', content: '.js-dropdown__lst--toplinks', visible: false, type: 'dropdown'},
        {btn: '.js-dropdown__btn--direktzugriff', content: '.js-dropdown__lst--direktzugriff', visible: false, type: 'dropdown'}
    ]);
});
