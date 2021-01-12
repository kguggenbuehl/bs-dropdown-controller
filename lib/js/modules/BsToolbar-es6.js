"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.BsToolbar = void 0;

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } }

function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); return Constructor; }

var BsToolbar = /*#__PURE__*/function () {
  function BsToolbar(toolbarItems, config) {
    var _this = this;

    _classCallCheck(this, BsToolbar);

    this.config = {
      toolbarBackground: '.js-toolbar-bg',
      navSkiplink: 'a[href="#mainnav"]',
      searchSkiplink: 'a[href="#search-input"]',
      searchInput: '#search-input',
      typeConfig: [{
        type: 'mobilenav',
        hasBackground: true,
        lastContentChild: 'li:last > *:last-child',
        typeId: 0
      }, {
        type: 'search',
        hasBackground: true,
        lastContentChild: '.searchform__submit',
        typeId: 1
      }, {
        type: 'dropdown',
        hasBackground: false,
        lastContentChild: 'li:last > *:last-child',
        typeId: 2
      }]
    };
    this.toolbarItems = [];
    this.backgroundVisible = false;
    this.backgroundAdded = false;

    if (config) {
      for (var prop in config) {
        this.config[prop] = config[prop];
      }
    }

    if (toolbarItems) {
      toolbarItems.forEach(function (item) {
        item.typeConfig = _this.config.typeConfig.find(function (type) {
          return type.type === item.type;
        });

        _this.toolbarItems.push(item);
      });
      this.addDOMElements();
      this.addEventHandler();
      this.modifySkiplinks();
    }
  } // fügt Background hinzu, falls nötig


  _createClass(BsToolbar, [{
    key: "addDOMElements",
    value: function addDOMElements() {
      var _this2 = this;

      this.toolbarItems.forEach(function (item) {
        $(item.btn).css({
          'zIndex': '2',
          'position': 'relative'
        }); // ins CSS übernehmen

        if (item.typeConfig.hasBackground && !_this2.backgroundAdded) {
          $('body').append('<div class="' + _this2.config.toolbarBackground.slice(1) + '"></div>');
          _this2.backgroundAdded = true;
          $('.js-toolbar-bg').on('click', function () {
            this.hideAll();
          }.bind(_this2));
        }
      });
    }
  }, {
    key: "addEventHandler",
    // fügt event-handler den Buttons hinzu
    value: function addEventHandler() {
      var _this3 = this;

      this.toolbarItems.forEach(function (item, index) {
        $(item.btn).on('click', function () {
          this.toggleContainer(index);
        }.bind(_this3));
      });
    }
  }, {
    key: "toggleContainer",
    // toggles den Content
    value: function toggleContainer(index) {
      var _this4 = this;

      var notClickedItems = this.getNotClickedItems(index);
      notClickedItems.forEach(function (item) {
        _this4.setState(item, false);
      });
      this.toggleState(index);
      this.showHideBackground();
      this.updateView();
    }
  }, {
    key: "getNotClickedItems",
    // gibt array aller Items, ausser dem geklickten zurück
    value: function getNotClickedItems(clickedItemIndex) {
      var notClickedItems = [];
      this.toolbarItems.map(function (item, index) {
        if (index !== clickedItemIndex) {
          notClickedItems.push(index);
        }
      });
      return notClickedItems;
    }
  }, {
    key: "setState",
    // setzt State für Item
    value: function setState(index, state) {
      this.toolbarItems[index].visible = state;
    }
  }, {
    key: "toggleState",
    // toggles State und Background-State
    value: function toggleState(index) {
      this.toolbarItems[index].visible = !this.toolbarItems[index].visible;

      if (this.toolbarItems[index].typeConfig.hasBackground) {
        this.backgroundVisible = this.toolbarItems[index].visible;
      }
    }
  }, {
    key: "updateView",
    // aktualisiert view gemäss state der items
    // setzt event-handlers für Tab (beim letzten Element wieder auf den Button)
    // setzt event-handlers für Esc (schliessen des Contents)
    // setzt event-handler für focusout, wenn kein Background da ist (schliessen des Contents)
    value: function updateView() {
      var _this5 = this;

      this.toolbarItems.map(function (item, index) {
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
          }.bind(_this5));
          $(item.btn + ', ' + item.content).focusout(function (e) {
            var focused = document.activeElement;

            if ($.contains(focused, e.relatedTarget)) {
              return;
            }

            this.hideAll();
          }.bind(_this5));
        } else {
          $(item.content).slideUp(200);
          $(item.btn).removeClass('active').attr('aria-expanded', 'false');
        }
      });
    }
  }, {
    key: "hideAll",
    // setzt alle states auf visible: false, view wird aktualisiert
    value: function hideAll() {
      var _this6 = this;

      this.toolbarItems.forEach(function (item, index) {
        return _this6.setState(index, false);
      });
      this.updateView();
      this.backgroundVisible = false;
      this.showHideBackground();
    }
  }, {
    key: "showHideBackground",
    // zeigt/versteckt den Hintergrund, je nachdem was in der Config der Stand ist
    value: function showHideBackground() {
      if (this.backgroundVisible) {
        $(this.config.toolbarBackground).fadeIn(200);
      } else {
        $(this.config.toolbarBackground).fadeOut(200);
      }
    }
  }, {
    key: "modifySkiplinks",
    // Skiplink für Navigation modifizieren, wenn Mobilenav sichtbar ist
    // Skiplink für Suche modifizieren, wenn die Suche ausgeblendet wird
    value: function modifySkiplinks() {
      var mobileNavItem = this.toolbarItems.find(function (item) {
        return item.type === 'mobilenav';
      });
      var searchItem = this.toolbarItems.find(function (item) {
        return item.type === 'search';
      });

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
    }
  }, {
    key: "checkIsVisible",
    // gibt true/false zurück, ob das Element sichtbar ist
    value: function checkIsVisible(element) {
      return !($(element).is(':hidden') || $(element).parents(':hidden').length);
    }
  }]);

  return BsToolbar;
}();

exports.BsToolbar = BsToolbar;