function BsDropdownController(dropdownItems, config) {
    this.config = {
        toolbarBackground: '.mobilenav__bg',
        typeConfig: [
            {type: 'mobilenav', hasBackground: false, skiplinkToModify: 'a[href="#mainnav"]'},
            {type: 'search', hasBackground: false, skiplinkToModify: 'a[href="#search-input"]'},
            {type: 'dropdown', hasBackground: false }
        ]
    };
    this.dropdownItems = [];
    this.backgroundVisible = false;
    this.backgroundAdded = false;

    // überschreibt Config, wenn mitgegeben
    // initialisiert BsDropdownController-Instanz
    this.init = function (dropdownItems, config) {
        if (config) {
            for (let prop in config) {
                this.config[prop] = config[prop];
            }
        }
        if (dropdownItems) {
            // pusht mitgegebene items in dropdownitems
            for (let i = 0; i < dropdownItems.length; i++) {
                const item = dropdownItems[i];
                // fügt typeConfig dem Item hinzu
                for (let i = 0; i < this.config.typeConfig.length; i++) {
                    if (this.config.typeConfig[i].type === item.type) {
                        item.typeConfig = this.config.typeConfig[i];
                    }
                }
                this.dropdownItems.push(item);
            }
            this.addDOMElements();
            this.addEventHandler();
            this.modifySkiplinks();
        }
    };
    // fügt Background hinzu, falls gewünscht
    // fügt click-handler an background
    this.addDOMElements = function () {
        for (let i = 0; i < this.dropdownItems.length; i++) {
            const item = this.dropdownItems[i];
            if (item.typeConfig.hasBackground && !this.backgroundAdded) {
                $('body').append('<div class="' + this.config.toolbarBackground.slice(1) + '"></div>');
                this.backgroundAdded = true;
                $(this.config.toolbarBackground).on('click', function () {
                    this.hideAllDropdowns();
                }.bind(this));
            }
        }
    };
    // fügt event-handler den Buttons hinzu
    this.addEventHandler = function () {
        for (let i = 0; i < this.dropdownItems.length; i++) {
            const item = this.dropdownItems[i];
            const index = i;
            $(item.btn).on('click', function () {
                this.toggleContent(index);
            }.bind(this));
        }
    };
    // Skiplink für Navigation modifizieren, wenn Mobilenav sichtbar ist
    // Skiplink für Suche modifizieren, wenn die Suche ausgeblendet wird
    this.modifySkiplinks = function () {
        let mobileNavItem;
        let searchItem;
        for (let i = 0; i < this.dropdownItems.length; i++) {
            const type = this.dropdownItems[i].type;
            if (type === 'mobilenav') {
                mobileNavItem = this.dropdownItems[i];
            }
            if (type === 'search') {
                searchItem = this.dropdownItems[i];
            }
        }
        if (mobileNavItem) {
            $(mobileNavItem.typeConfig.skiplinkToModify).on('click', function (e) {
                if (this.isElementVisible(mobileNavItem.btn)) {
                    e.preventDefault();
                    $(mobileNavItem.btn).click();
                    $(mobileNavItem.content).find('li:first-child>a').focus();
                    return false;
                }
            }.bind(this));
        }
        if (searchItem) {
            $(searchItem.typeConfig.skiplinkToModify).on('click', function (e) {
                if (this.isElementVisible(searchItem.btn)) {
                    $(searchItem.btn).click();
                }
            }.bind(this));
        }
    };
    // aktualisiert view gemäss state der items
    // setzt event-handlers für Tab (beim letzten Element wieder auf den Button)
    // setzt event-handlers für Esc (schliessen des Contents)
    // setzt event-handler für focusout, wenn kein Background da ist (schliessen des Contents)
    this.updateView = function () {
        for (let i = 0; i < this.dropdownItems.length; i++) {
            const item = this.dropdownItems[i];
            const index = i;
            if (item.visible) {
                $(item.content).fadeIn(200);
                $(item.btn).addClass('active').attr('aria-expanded', 'true');
                $(item.btn + ', ' + item.content).on('keydown', function (e) {
                    if (e.key === 'Escape') {
                        this.hideAllDropdowns();
                        $(this.dropdownItems[index].btn).focus();
                        return false;
                    }
                    if (!e.shiftKey && e.key === 'Tab') {
                        if (e.target === this.getLastFocusableElement(this.dropdownItems[index].content)) {
                            e.preventDefault();
                            $(this.dropdownItems[index].btn).focus();
                            return false;
                        }
                    }
                    if (e.shiftKey && e.key === 'Tab') {
                        if ($(e.target).hasClass(this.dropdownItems[index].btn.substring(1)) && $(this.dropdownItems[index].content).is(':visible')) {
                            e.preventDefault();
                            this.getLastFocusableElement(this.dropdownItems[index].content).focus();
                            return false;
                        }
                    }
                }.bind(this));
                if (!item.typeConfig.hasBackground) {
                    $(document).on("click", function(e){
                        if(!item.visible) return; // nur wenn das item sichtbar ist, sonst gibts ein durcheinander
                        var target = $(e.target);
                        if(target.closest(item.btn).length || target.closest(item.content).length) {
                            return;
                        } else {
                            this.hideAllDropdowns();
                        }
                    }.bind(this));
                }
                if (item.typeConfig.type === 'search') {
                    $(item.content).find('input[type=search]').focus();
                }
            } else {
                $(item.content).fadeOut(200);
                $(item.btn).removeClass('active').attr('aria-expanded', 'false');
            }
        }
    };
    // toggles den Content
    this.toggleContent = function (index) {
        const notClickedItems = this.getIndexArrayOfNotClickedItems(index);
        for (let i = 0; i < notClickedItems.length; i++) {
            this.setVisibleState(notClickedItems[i], false);
        }
        this.toggleVisibleState(index);
        this.toggleBackground();
        this.updateView();
    };
    // gibt ein array aller Indexe, ausser dem Index des geklickten Items zurück
    this.getIndexArrayOfNotClickedItems = function (clickedItemIndex) {
        let notClickedItems = [];
        for (let i = 0; i < this.dropdownItems.length; i++) {
            if (i !== clickedItemIndex) {
                notClickedItems.push(i);
            }
        }
        return notClickedItems;
    };
    // setzt alle states auf visible: false, view wird aktualisiert
    this.hideAllDropdowns = function () {
        for (let i = 0; i < this.dropdownItems.length; i++) {
            this.setVisibleState(i, false);
        }
        this.updateView();
        this.backgroundVisible = false;
        this.toggleBackground();
    };
    // gibt true/false zurück, ob das Element sichtbar ist
    this.isElementVisible = function (element) {
        return $(element).is(':visible');
    };
    // setzt State für Item
    this.setVisibleState = function (index, state) {
        this.dropdownItems[index].visible = state;
    };
    // toggles State und Background-State
    this.toggleVisibleState = function (index) {
        this.dropdownItems[index].visible = !this.dropdownItems[index].visible;
        if (this.dropdownItems[index].typeConfig.hasBackground) {
            this.backgroundVisible = this.dropdownItems[index].visible;
        }
    };
    // zeigt/versteckt den Hintergrund, je nachdem was in der Config der Stand ist
    this.toggleBackground = function () {
        if (this.backgroundVisible) {
            $(this.config.toolbarBackground).fadeIn(200);
        } else {
            $(this.config.toolbarBackground).fadeOut(200);
        }
    };
    // gibt das letzte fokusierbare Element zurück
    this.getLastFocusableElement = function (containerClass) {
        const containerElement = document.querySelector(containerClass);
        const focusableElements = containerElement.querySelectorAll(
            'a, button, input, textarea, select, details, [tabindex]:not([tabindex="-1"])'
        );
        const filtered = [];
        // only visible elements!
        focusableElements.forEach((elem) => {
            if(elem.offsetWidth > 0 && elem.offsetHeight > 0) filtered.push(elem);
        });
        return filtered[filtered.length - 1];
    };
    this.init(dropdownItems, config);
}
