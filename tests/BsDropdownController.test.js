const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createEnvironment(file) {
	const timers = new Map();
	let nextTimer = 0;
	const elements = new Map();
	const document = { querySelector: (selector) => elements.get(selector) };
	const window = {
		setTimeout(callback) {
			const id = ++nextTimer;
			timers.set(id, callback);
			return id;
		},
		clearTimeout(id) {
			timers.delete(id);
		},
		getComputedStyle(element) {
			return {
				display: element.style?.display || "block",
				paddingBlock: element.style?.paddingBlock || "12px",
				visibility: element.visibility || "visible",
			};
		},
	};
	const source = fs.readFileSync(path.join(__dirname, "..", "src", "js", "modules", file), "utf8");
	const Controller = vm.runInNewContext(`${source}\n;BsDropdownController`, { document, window });
	return {
		controller: new Controller(null),
		elements,
		runTimers() {
			for (const [id, callback] of timers) {
				timers.delete(id);
				callback();
			}
		},
	};
}

function candidate({ tabIndex = 0, disabled = false, hidden = false, inert = false, visibility = "visible", editable = false, explicitTabIndex = false } = {}) {
	return {
		tabIndex,
		visibility,
		isContentEditable: editable,
		parentElement: { isContentEditable: false },
		hasAttribute: () => explicitTabIndex,
		matches: () => disabled,
		closest: () => inert,
		getClientRects: () => hidden ? [] : [{}],
	};
}

function animatedElement() {
	const style = {
		removeProperty(property) {
			delete this[property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())];
		},
	};
	return { style, scrollHeight: 100, offsetHeight: 100 };
}

for (const file of ["BsDropdownController.js", "BsDropdownController.min.js"]) {
	test(`${file}: finds the last eligible element in tab order`, () => {
		const { controller, elements } = createEnvironment(file);
		const first = candidate();
		const last = candidate();
		const items = [first, last, candidate({ disabled: true }), candidate({ hidden: true }),
			candidate({ inert: true }), candidate({ visibility: "hidden" }), candidate({ tabIndex: -2 })];
		elements.set(".content", { querySelectorAll: () => items });
		assert.equal(controller.getLastFocusableElement(".content"), last);

		const low = candidate({ tabIndex: 1 });
		const high = candidate({ tabIndex: 3 });
		elements.set(".content", { querySelectorAll: () => [high, low] });
		assert.equal(controller.getLastFocusableElement(".content"), high);
		const editable = candidate({ editable: true, tabIndex: -1 });
		elements.set(".content", { querySelectorAll: () => [high, editable, candidate({ editable: true, tabIndex: -1, explicitTabIndex: true })] });
		assert.equal(controller.getLastFocusableElement(".content"), editable);
		const checkedRadio = Object.assign(candidate(), { type: "radio", name: "group", checked: true });
		const otherRadio = Object.assign(candidate(), { type: "radio", name: "group", checked: false });
		const root = { querySelectorAll: () => [checkedRadio, otherRadio] };
		checkedRadio.getRootNode = otherRadio.getRootNode = () => root;
		elements.set(".content", { querySelectorAll: () => [checkedRadio, otherRadio] });
		assert.equal(controller.getLastFocusableElement(".content"), checkedRadio);
		elements.set(".content", { querySelectorAll: () => [candidate({ disabled: true })] });
		assert.equal(controller.getLastFocusableElement(".content"), undefined);
	});

	test(`${file}: Shift+Tab does not trap focus when content has no eligible element`, () => {
		const { controller, elements } = createEnvironment(file);
		const handlers = {};
		const button = {
			classList: { contains: () => true },
			addEventListener: (name, handler) => { handlers[name] = handler; },
		};
		const content = {
			offsetWidth: 1,
			querySelectorAll: () => [candidate({ disabled: true })],
			addEventListener() {},
		};
		elements.set(".button", button);
		elements.set(".content", content);
		controller.dropdownItems = [{ btn: ".button", content: ".content", typeConfig: { hasBackground: true } }];
		controller.addEventHandler();
		let prevented = false;
		handlers.keydown({ key: "Tab", shiftKey: true, target: button, preventDefault() { prevented = true; } });
		assert.equal(prevented, false);
	});

	test(`${file}: interrupted slide animations preserve the latest state and padding`, () => {
		const { controller, runTimers } = createEnvironment(file);
		const element = animatedElement();
		controller.slideDown(element);
		controller.slideUp(element);
		runTimers();
		assert.equal(element.style.display, "none");
		assert.equal(element.style.paddingBlock, "12px");
		assert.equal(element.style.height, undefined);

		controller.slideUp(element);
		controller.slideDown(element);
		runTimers();
		assert.equal(element.style.display, "block");
		assert.equal(element.style.paddingBlock, "12px");
		assert.equal(element.style.height, undefined);
	});

	test(`${file}: interrupted fades preserve the latest state`, () => {
		const { controller, runTimers } = createEnvironment(file);
		const element = animatedElement();
		controller.fadeIn(element);
		controller.fadeOut(element);
		runTimers();
		assert.equal(element.style.display, "none");
		assert.equal(element.style.opacity, 0);

		controller.fadeOut(element);
		controller.fadeIn(element);
		runTimers();
		assert.equal(element.style.display, "block");
		assert.equal(element.style.opacity, 1);
	});
}
