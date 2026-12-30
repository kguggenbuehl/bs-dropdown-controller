const path = require("node:path");
const { test, expect } = require("@playwright/test");

async function setupSearch(page, moduleFile) {
	await page.setContent(`
		<style>
			.toggle { display: none; }
			.js-BsDropdownController-bg { display: none; width: 10px; height: 10px; }
			@media (max-width: 620px) {
				.toggle { display: block; }
				.content { display: none; }
			}
		</style>
		<a href="#search-input">Search</a>
		<button class="toggle" aria-expanded="false">Toggle</button>
		<div class="content">
			<input id="search-input" type="search">
			<button class="submit">Submit</button>
			<button disabled>Disabled</button>
		</div>
		<button class="after">After</button>
	`);
	await page.addScriptTag({ path: path.join(__dirname, "../../src/js/modules", moduleFile) });
	await page.evaluate(() => {
		window.controller = new BsDropdownController([
			{ type: "search", btn: ".toggle", content: ".content", visible: false },
		], { mobileBreakpoint: 620, slideTime: 80 });
	});
}

for (const moduleFile of ["BsDropdownController.js", "BsDropdownController.min.js"]) {
	test.describe(moduleFile, () => {
		test("mobile Tab, Shift+Tab and Escape return focus to the visible toggle", async ({ page }) => {
			await page.setViewportSize({ width: 500, height: 800 });
			await setupSearch(page, moduleFile);
			await page.locator(".toggle").click();
			await expect(page.locator("#search-input")).toBeFocused();
			await page.keyboard.press("Tab");
			await expect(page.locator(".submit")).toBeFocused();
			await page.keyboard.press("Tab");
			await expect(page.locator(".toggle")).toBeFocused();
			await page.keyboard.press("Shift+Tab");
			await expect(page.locator(".submit")).toBeFocused();
			await page.keyboard.press("Escape");
			await expect(page.locator(".toggle")).toBeFocused();
			await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded", "false");
			await expect(page.locator(".content")).toHaveCSS("display", "none");
		});

		test("desktop and breakpoint changes preserve native focus when the toggle is hidden", async ({ page }) => {
			await page.setViewportSize({ width: 1000, height: 800 });
			await setupSearch(page, moduleFile);
			await expect(page.locator(".toggle")).toBeHidden();
			await page.locator(".submit").focus();
			await page.keyboard.press("Tab");
			await expect(page.locator(".after")).toBeFocused();
			await page.locator("#search-input").focus();
			await page.keyboard.press("Escape");
			await expect(page.locator("#search-input")).toBeFocused();

			await page.setViewportSize({ width: 500, height: 800 });
			await expect(page.locator(".toggle")).toBeVisible();
			await expect(page.locator(".content")).toBeHidden();
			await page.locator(".toggle").click();
			await expect(page.locator("#search-input")).toBeFocused();
			await page.setViewportSize({ width: 1000, height: 800 });
			await expect(page.locator(".toggle")).toBeHidden();
			await page.keyboard.press("Escape");
			await expect(page.locator("#search-input")).toBeFocused();
			await expect(page.locator(".content")).toBeVisible();
		});

		test("Escape does not focus a toggle hidden by visibility", async ({ page }) => {
			await page.setViewportSize({ width: 500, height: 800 });
			await setupSearch(page, moduleFile);
			await page.locator(".toggle").click();
			await page.evaluate(() => {
				const toggle = document.querySelector(".toggle");
				toggle.style.visibility = "hidden";
				toggle.focus = () => { window.hiddenToggleFocused = true; };
			});
			await page.keyboard.press("Escape");
			await expect.poll(() => page.evaluate(() => window.hiddenToggleFocused)).toBeUndefined();
			await expect(page.locator(".content")).toBeHidden();
		});

		test("a standalone dropdown opens and closes without a background", async ({ page }) => {
			const errors = [];
			page.on("pageerror", (error) => errors.push(error.message));
			await page.setContent(`
				<button class="toggle" aria-expanded="false">Toggle</button>
				<div class="content" style="display: none"><a href="#item">Item</a></div>
			`);
			await page.addScriptTag({ path: path.join(__dirname, "../../src/js/modules", moduleFile) });
			await page.evaluate(() => {
				new BsDropdownController([
					{ type: "dropdown", btn: ".toggle", content: ".content", visible: false },
				], { slideTime: 80 });
			});
			await page.locator(".toggle").click();
			await expect(page.locator(".content")).toBeVisible();
			await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded", "true");
			await page.keyboard.press("Escape");
			await expect(page.locator(".content")).toBeHidden();
			await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded", "false");
			await expect(page.locator(".js-BsDropdownController-bg")).toHaveCount(0);
			expect(errors).toEqual([]);

			await page.evaluate(() => {
				const background = document.createElement("div");
				background.className = "js-BsDropdownController-bg";
				background.style.cssText = "display: block; width: 10px; height: 10px";
				document.body.append(background);
			});
			await page.locator(".toggle").click();
			await page.keyboard.press("Escape");
			await page.waitForTimeout(120);
			await expect(page.locator(".js-BsDropdownController-bg")).toBeVisible();
			expect(errors).toEqual([]);
		});

		test("rapid toggles leave the content and background in the latest state", async ({ page }) => {
			await page.setViewportSize({ width: 500, height: 800 });
			await setupSearch(page, moduleFile);
			await page.evaluate(async () => {
				const toggle = document.querySelector(".toggle");
				const wait = () => new Promise((resolve) => setTimeout(resolve, 25));
				toggle.click();
				await wait();
				toggle.click();
				await wait();
				toggle.click();
			});
			await page.waitForTimeout(120);
			await expect(page.locator(".content")).toBeVisible();
			await expect(page.locator(".js-BsDropdownController-bg")).toBeVisible();
			await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded", "true");

			await page.evaluate(async () => {
				const toggle = document.querySelector(".toggle");
				const wait = () => new Promise((resolve) => setTimeout(resolve, 25));
				toggle.click();
				await wait();
				toggle.click();
				await wait();
				toggle.click();
			});
			await page.waitForTimeout(120);
			await expect(page.locator(".content")).toBeHidden();
			await expect(page.locator(".js-BsDropdownController-bg")).toBeHidden();
			await expect(page.locator(".toggle")).toHaveAttribute("aria-expanded", "false");
		});
	});
}

test.fixme("a closed mobile search reappears when resizing to desktop", async ({ page }) => {
	await page.setViewportSize({ width: 500, height: 800 });
	await setupSearch(page, "BsDropdownController.js");
	await page.locator(".toggle").click();
	await page.locator(".toggle").click();
	await expect(page.locator(".content")).toBeHidden();
	await page.setViewportSize({ width: 1000, height: 800 });
	await expect(page.locator(".content")).toBeVisible();
});
