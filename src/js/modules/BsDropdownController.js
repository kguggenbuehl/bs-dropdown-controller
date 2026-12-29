// Version 1.2
class BsDropdownController {
	static DEFAULT_CONFIG = {
		toolbarBackground: ".js-BsDropdownController-bg",
		slideTime: 200,
		mobileBreakpoint: 768,
		typeConfig: [
			{ type: "mobilenav", hasBackground: true, skiplinkToModify: 'a[href="#mainnav"]' },
			{ type: "search", hasBackground: true, skiplinkToModify: 'a[href="#search-input"]' },
			{ type: "dropdown-with-background", hasBackground: true },
			{ type: "dropdown", hasBackground: false },
		],
	};

	constructor(dropdownItems = [], config = {}) {
		// überschreibt Config, wenn mitgegeben
		this.config = {
			...BsDropdownController.DEFAULT_CONFIG,
			...config,
		};
		this.backgroundVisible = false;
		this.backgroundAdded = false;
		this.dropdownItems = [];

		// initialisiert BsDropdownController-Instanz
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
			this.init();
		}
	}

	init() {
		this.addDOMElements();
		this.addEventHandler();
		this.modifySkiplinks();
	}

	// fügt Background hinzu, falls gewünscht
	// fügt click-handler an background
	addDOMElements() {
		for (let i = 0; i < this.dropdownItems.length; i++) {
			const item = this.dropdownItems[i];
			if (item.typeConfig.hasBackground && !this.backgroundAdded) {
				const bg = document.createElement("div");
				bg.className = this.config.toolbarBackground.replace(".", "");
				document.body.append(bg);
				this.backgroundAdded = true;
				document.querySelector(this.config.toolbarBackground).addEventListener("click", () => {
					this.hideAllDropdowns();
				});
			}
		}
	}
	// fügt event-handler den Buttons hinzu
    // setzt event-handlers für Tab (beim letzten Element wieder auf den Button)
	// setzt event-handlers für Esc (schliessen des Contents)
	// setzt event-handler für focusout, wenn kein Background da ist (schliessen des Contents)
	addEventHandler() {
		for (let i = 0; i < this.dropdownItems.length; i++) {
			const item = this.dropdownItems[i];
			const index = i;
			const itemBtn = document.querySelector(item.btn);
			const itemContent = document.querySelector(item.content);

			itemBtn.addEventListener("click", () => {
				this.toggleContent(index);
			});

			[itemBtn, itemContent].forEach((item) => {
				item.addEventListener("keydown", (e) => {
					if (e.key === "Escape") {
						this.hideAllDropdowns();
						document.querySelector(this.dropdownItems[index].btn).focus();
						return false;
					}
					if (!e.shiftKey && e.key === "Tab") {
						if (e.target === this.getLastFocusableElement(this.dropdownItems[index].content) && this.isElementVisible(this.dropdownItems[index].btn)) {
							e.preventDefault();
							document.querySelector(this.dropdownItems[index].btn).focus();
							return false;
						}
					}
					if (e.shiftKey && e.key === "Tab") {
						if (e.target.classList.contains(this.dropdownItems[index].btn.substring(1)) && this.isElementVisible(this.dropdownItems[index].content)) {
							e.preventDefault();
							this.getLastFocusableElement(this.dropdownItems[index].content).focus();
							return false;
						}
					}
				});
			});
			if (!item.typeConfig.hasBackground) {
				[itemBtn, itemContent].forEach((element) => {
					element.addEventListener("focusout", (e) => {
						// return wenn neuer Fokus ist innerhalb Dropdowns oder ein Button dieser BsDropdown-Instanz
						let relatedTargetClassesString = e.relatedTarget ? e.relatedTarget.classList.toString() : [];
						let dropdownItemsIsRelatedTarget = this.dropdownItems.filter((item) => relatedTargetClassesString.includes(item.btn.slice(1))).length > 0 ? true : false;
						if (itemContent.contains(e.relatedTarget) || dropdownItemsIsRelatedTarget) {
							return;
						}
						this.hideAllDropdowns();
					});
				});
			}
		}
	}
	// Skiplink für Navigation modifizieren, wenn Mobilenav sichtbar ist
	// Skiplink für Suche modifizieren, wenn die Suche ausgeblendet wird
	modifySkiplinks() {
		let mobileNavItem;
		let searchItem;
		for (let i = 0; i < this.dropdownItems.length; i++) {
			const type = this.dropdownItems[i].type;
			if (type === "mobilenav") {
				mobileNavItem = this.dropdownItems[i];
			}
			if (type === "search") {
				searchItem = this.dropdownItems[i];
			}
		}
		if (mobileNavItem) {
			document.querySelector(mobileNavItem.typeConfig.skiplinkToModify).addEventListener("click", (e) => {
				if (this.isElementVisible(mobileNavItem.btn)) {
					e.preventDefault();
					document.querySelector(mobileNavItem.btn).click();
					setTimeout(function () {
						document.querySelector(mobileNavItem.content + " li:first-child>a").focus();
					}, 10);
					return false;
				}
			});
		}
		if (searchItem) {
			document.querySelector(searchItem.typeConfig.skiplinkToModify).addEventListener("click", (e) => {
				if (!this.isElementVisible(searchItem.content)) {
					document.querySelector(searchItem.btn).click();
				}
			});
		}
	}
	// aktualisiert view gemäss state der items
	updateView() {
		for (let i = 0; i < this.dropdownItems.length; i++) {
			const item = this.dropdownItems[i];
			const index = i;
			const itemBtn = document.querySelector(item.btn);
			const itemContent = document.querySelector(item.content);

			if (item.visible) {
				this.slideDown(itemContent, this.config.slideTime);

				itemBtn.classList.add("active");
				itemBtn.setAttribute("aria-expanded", "true");
				document.querySelector("html").classList.add("js-" + item.type + "-active");

				if (item.type === "search") {
					itemContent.querySelector("input[type=search]").focus();
				}
			} else {
				if (item.type === "search" && window.innerWidth > this.config.mobileBreakpoint) {
					continue;
				} else {
                    this.slideUp(itemContent, this.config.slideTime)

					itemBtn.classList.remove("active");
					itemBtn.setAttribute("aria-expanded", "false");
					document.querySelector("html").classList.remove("js-" + item.type + "-active");
				}
			}
		}
	}
	// toggles den Content
	toggleContent(index) {
		const notClickedItems = this.getIndexArrayOfNotClickedItems(index);
		for (let i = 0; i < notClickedItems.length; i++) {
			this.setVisibleState(notClickedItems[i], false);
		}
		this.toggleVisibleState(index);
		this.toggleBackground();
		this.updateView();
	}
	// gibt ein array aller Indexe, ausser dem Index des geklickten Items zurück
	getIndexArrayOfNotClickedItems(clickedItemIndex) {
		let notClickedItems = [];
		for (let i = 0; i < this.dropdownItems.length; i++) {
			if (i !== clickedItemIndex) {
				notClickedItems.push(i);
			}
		}
		return notClickedItems;
	}
	// setzt alle states auf visible: false, view wird aktualisiert
	hideAllDropdowns() {
		for (let i = 0; i < this.dropdownItems.length; i++) {
			this.setVisibleState(i, false);
		}
		this.updateView();
		this.backgroundVisible = false;
		this.toggleBackground();
	}
	// gibt true/false zurück, ob das Element sichtbar ist
	isElementVisible(selector) {
		const element = document.querySelector(selector);
		return !!(element && (element.offsetWidth || element.offsetHeight || element.getClientRects().length));
	}
	// setzt State für Item
	setVisibleState(index, state) {
		this.dropdownItems[index].visible = state;
	}
	// toggles State und Background-State
	toggleVisibleState(index) {
		this.dropdownItems[index].visible = !this.dropdownItems[index].visible;
		if (this.dropdownItems[index].typeConfig.hasBackground) {
			this.backgroundVisible = this.dropdownItems[index].visible;
		}
	}
	// zeigt/versteckt den Hintergrund, je nachdem was in der Config der Stand ist
	toggleBackground() {
		if (this.backgroundVisible) {
			this.fadeIn(document.querySelector(this.config.toolbarBackground), this.config.slideTime);
		} else {
			this.fadeOut(document.querySelector(this.config.toolbarBackground), this.config.slideTime);
		}
	}
	// gibt das letzte fokusierbare Element zurück
	getLastFocusableElement(containerClass) {
		const containerElement = document.querySelector(containerClass);
		const focusableElements = containerElement.querySelectorAll('a, button, input:not([type="hidden"]), textarea, select, details, [tabindex]:not([tabindex="-1"])');
		return focusableElements[focusableElements.length - 1];
	}
    // faded gegebenes Element ein
	fadeIn(element, duration = 200) {
		element.style.opacity = 0;
		element.style.display = "block";
		element.style.transition = `opacity ${duration}ms`;

		window.setTimeout(function () {
			element.style.opacity = 1;
		}, 0);
	}
    // faded gegebenes Element aus
	fadeOut(element, duration = 200) {
		element.style.transition = `opacity ${duration}ms`;
		element.style.opacity = 0;

		window.setTimeout(function () {
			element.style.display = "none";
		}, duration);
	}
    // öffnet gegebenes Element als Dropdown/Slider
	slideDown(element, duration = 200) {

		element.style.removeProperty("display");

		let display = window.getComputedStyle(element).display;
        let paddingBlock = window.getComputedStyle(element).paddingBlock;

		if (display === "none") {
			display = "block";
		}

		element.style.display = display;

		const height = element.scrollHeight;

		element.style.overflow = "hidden";
		element.style.height = "0px";
        element.style.paddingBlock = "0px";

		// Reflow erzwingen
		element.offsetHeight;

		element.style.transition = `height ${duration}ms ease, padding-block ${duration}ms ease`;
		element.style.height = height + "px";
        element.style.paddingBlock = paddingBlock;

		window.setTimeout(() => {
			element.style.removeProperty("height");
			element.style.removeProperty("overflow");
			element.style.removeProperty("transition");
		}, duration);
	}
    // schliesst gegebenes Element als Dropdown/Slider
	slideUp(element, duration = 200) {

		element.style.height = element.scrollHeight + "px";
		element.style.overflow = "hidden";

        let paddingBlock = window.getComputedStyle(element).paddingBlock;

		// Reflow
		element.offsetHeight;

		element.style.transition = `height ${duration}ms ease, padding-block ${duration}ms ease`;
		element.style.height = "0px";
        element.style.paddingBlock = "0px"

		window.setTimeout(() => {
			element.style.display = "none";
			element.style.removeProperty("height");
			element.style.removeProperty("overflow");
			element.style.removeProperty("transition");
            element.style.paddingBlock = paddingBlock;
		}, duration);
	}
}
