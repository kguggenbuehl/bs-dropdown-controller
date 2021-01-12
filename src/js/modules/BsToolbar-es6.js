export class BsToolbar {

    constructor(toolbarItems, config) {
        this.config = {
            toolbarBackground: '.js-toolbar-bg',
            navSkiplink: 'a[href="#mainnav"]',
            searchSkiplink: 'a[href="#search-input"]',
            searchInput: '#search-input',
            typeConfig: [
                {type: 'mobilenav', hasBackground: true, lastContentChild: 'li:last > *:last-child', typeId: 0},
                {type: 'search', hasBackground: true, lastContentChild: '.searchform__submit', typeId: 1},
                {type: 'dropdown', hasBackground: false, lastContentChild: 'li:last > *:last-child', typeId: 2}
            ]
        };
        this.toolbarItems = [];
        this.backgroundVisible = false;
        this.backgroundAdded = false;
        if (config) {
            for (let prop in config) {
                this.config[prop] = config[prop];
            }
        }
        if (toolbarItems) {
            toolbarItems.forEach(item => {
                item.typeConfig = this.config.typeConfig.find(type => type.type === item.type);
                this.toolbarItems.push(item);
            });
            this.addDOMElements();
            this.addEventHandler();
            this.modifySkiplinks();
        }
    }
    // fügt Background hinzu, falls nötig
    addDOMElements() {
        this.toolbarItems.forEach(item => {
            $(item.btn).css({'zIndex': '2', 'position': 'relative'}); // ins CSS übernehmen
            if (item.typeConfig.hasBackground && !this.backgroundAdded) {
                $('body').append('<div class="' + this.config.toolbarBackground.slice(1) + '"></div>');
                this.backgroundAdded = true;
                $('.js-toolbar-bg').on('click', function () {
                    this.hideAll();
                }.bind(this));
            }
        });
    };
    // fügt event-handler den Buttons hinzu
    addEventHandler() {
        this.toolbarItems.forEach((item, index) => {
            $(item.btn).on('click', function () {
                this.toggleContainer(index);
            }.bind(this));
        });
    };
    // toggles den Content
    toggleContainer(index) {
        let notClickedItems = this.getNotClickedItems(index);
        notClickedItems.forEach((item) => {
            this.setState(item, false);
        });
        this.toggleState(index);
        this.showHideBackground();
        this.updateView();
    };
    // gibt array aller Items, ausser dem geklickten zurück
    getNotClickedItems(clickedItemIndex) {
        let notClickedItems = [];
        this.toolbarItems.map((item, index) => {
            if (index !== clickedItemIndex) {
                notClickedItems.push(index);
            }
        });
        return notClickedItems;
    };
    // setzt State für Item
    setState(index, state) {
        this.toolbarItems[index].visible = state;
    };
    // toggles State und Background-State
    toggleState(index) {
        this.toolbarItems[index].visible = !this.toolbarItems[index].visible;
        if (this.toolbarItems[index].typeConfig.hasBackground) {
            this.backgroundVisible = this.toolbarItems[index].visible;
        }
    };
    // aktualisiert view gemäss state der items
    // setzt event-handlers für Tab (beim letzten Element wieder auf den Button)
    // setzt event-handlers für Esc (schliessen des Contents)
    // setzt event-handler für focusout, wenn kein Background da ist (schliessen des Contents)
    updateView() {
        this.toolbarItems.map((item, index) => {
            if (item.visible) {
                $(item.content).slideDown(200);
                $(item.btn).addClass('active').attr('aria-expanded', 'true');
                $(item.btn + ', ' + item.content).on('keydown', function (e) {
                    if (e.keyCode === 27) {
                        this.hideAll();
                        $(this.toolbarItems[index].btn).focus();
                        return false;
                    }
                    if (e.keyCode === 9) {
                        if (e.target === $(this.toolbarItems[index].content).find(this.toolbarItems[index].typeConfig.lastContentChild)[0]) {
                            e.preventDefault();
                            $(this.toolbarItems[index].btn).focus();
                            return false;
                        }
                    }
                }.bind(this));
                if(!item.typeConfig.hasBackground) {
                    $(item.btn + ', ' + item.content).focusout(function (e) {
                        const focused = document.activeElement;
                        if ($.contains(focused, e.relatedTarget)) {
                            return;
                        }
                        this.hideAll();
                    }.bind(this));
                }
            } else {
                $(item.content).slideUp(200);
                $(item.btn).removeClass('active').attr('aria-expanded', 'false');
            }
        });
    };
    // setzt alle states auf visible: false, view wird aktualisiert
    hideAll() {
        this.toolbarItems.forEach((item, index) => this.setState(index, false));
        this.updateView();
        this.backgroundVisible = false;
        this.showHideBackground();
    };
    // zeigt/versteckt den Hintergrund, je nachdem was in der Config der Stand ist
    showHideBackground() {
        if (this.backgroundVisible) {
            $(this.config.toolbarBackground).fadeIn(200);
        } else {
            $(this.config.toolbarBackground).fadeOut(200);
        }
    };
    // Skiplink für Navigation modifizieren, wenn Mobilenav sichtbar ist
    // Skiplink für Suche modifizieren, wenn die Suche ausgeblendet wird
    modifySkiplinks() {
        const mobileNavItem = this.toolbarItems.find(item => item.type === 'mobilenav');
        const searchItem = this.toolbarItems.find(item => item.type === 'search');
        if (mobileNavItem) {
            $(this.config.navSkiplink).on('click', function (e) {
                if ($(mobileNavItem.btn).is(':visible')) {
                    e.preventDefault();
                    $(mobileNavItem.btn).click();
                    $(mobileNavItem.content).find('li:first-child>a').focus();
                    return false;
                }
            }.bind(this));
        }
        if (searchItem) {
            $(this.config.searchSkiplink).on('click', function (e) {
                if (!this.checkIsVisible($(this.config.searchInput))) {
                    $(searchItem.btn).click();
                }
            }.bind(this));
        }
    };
    // gibt true/false zurück, ob das Element sichtbar ist
    checkIsVisible(element) {
        return !($(element).is(':hidden') || $(element).parents(':hidden').length);
    };
}
