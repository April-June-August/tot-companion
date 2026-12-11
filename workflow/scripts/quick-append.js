#!/usr/bin/env osascript -l JavaScript
ObjC.import("stdlib");
ObjC.import("AppKit");
const app = Application.currentApplication();
app.includeStandardAdditions = true;

// `app.theClipboard()` only reads the first pasteboard item and throws
// "Can't convert types. (-1700)" when that item has no text (e.g. a lone
// org.nspasteboard.TransientType marker), so read plain text via NSPasteboard.
function readClipboardText() {
	const s = $.NSPasteboard.generalPasteboard.stringForType($.NSPasteboardTypeString);
	return s.isNil() ? "" : s.js;
}

//──────────────────────────────────────────────────────────────────────────────

function getFrontAppName() {
	return Application("System Events").applicationProcesses.where({ frontmost: true }).name()[0];
}

// function frontBrowser() {
// 	const frontAppName = getFrontAppName();
// 	// biome-ignore format: -
// 	const chromiumVariants = [ "Google Chrome", "Chromium", "Opera", "Vivaldi", "Brave Browser", "Microsoft Edge", "Arc" ];
// 	const webkitVariants = ["Safari", "Webkit"];
// 	const isChromium = chromiumVariants.some((appName) => frontAppName.startsWith(appName));
// 	const isWebKit = webkitVariants.some((appName) => frontAppName.startsWith(appName));

// 	if (isChromium) return "chromium";
// 	else if (isWebKit) return "webkit";
// 	return "no browser";
// }

// function browserTab() {
// 	const frontmostApp = Application(getFrontAppName());
// 	const browserType = frontBrowser();

// 	let title, url;
// 	if (browserType === "chromium") {
// 		// @ts-ignore
// 		url = frontmostApp.windows[0].activeTab.url();
// 		// @ts-ignore
// 		title = frontmostApp.windows[0].activeTab.name();
// 	} else if (browserType === "webkit") {
// 		// @ts-ignore
// 		url = frontmostApp.documents[0].url();
// 		// @ts-ignore
// 		title = frontmostApp.documents[0].name();
// 	} else {
// 		app.displayNotification("", { withTitle: "Frontmost app is not a supported browser.", subtitle: "" });
// 		return;
// 	}
// 	return { url: url, title: title };
// }

//──────────────────────────────────────────────────────────────────────────────

/** @type {AlfredRun} */
// biome-ignore lint/correctness/noUnusedVariables: Alfred run
function run(argv) {
	const tot = Application("Tot");
	tot.includeStandardAdditions = true;

	var dot_to_append_to;

	if ($.getenv("selected_dot") === "") {
		// Environment variable "selected_dot" does not exist.
		// so this is quick append
		dot_to_append_to = $.getenv("quick_append_to_dot");
	} else {
		dot_to_append_to = $.getenv("selected_dot");
	}

	const appendPrefix = $.getenv("append_prefix");
	// const isBrowser = frontBrowser() !== "no browser";

	// get clipboard text
	let clipboardText;
	clipboardText = readClipboardText();

	// GUARD
	if (!clipboardText) return "";

	// determine text
	let text = "\n" + appendPrefix + clipboardText;
	// if (isBrowser) {
	// 	const { url, title } = browserTab();
	// 	const mdlink = `[${title}](${url})`;
	// 	const sep = clipboardText ? " " : "";
	// 	text += sep + mdlink;
	// }

	// append
	const empty = tot.openLocation(`tot://${dot_to_append_to}/content`).split("\n").filter(line => line.trim() !== "").length === 0;
	if (empty) {
		tot.openLocation(`tots://${dot_to_append_to}/replace?text=${encodeURIComponent(text.trim().replace(/\r/g, "\n"))}`);
	} else {
		tot.openLocation(`tots://${dot_to_append_to}/append?text=${encodeURIComponent(text.replace(/\r/g, "\n"))}`);
	} 

	// hide the app if the app you were in is not Tot
	if (!getFrontAppName().startsWith("Tot")) {
		const totProcess = Application("System Events").applicationProcesses.byName("Tot");
		totProcess.visible = false
	}

	// Pass for Alfred notification
	return text.trim().replace(/\r/g, "\n");
}
