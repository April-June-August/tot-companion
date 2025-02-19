#!/usr/bin/env osascript -l JavaScript
ObjC.import("stdlib");
ObjC.import('AppKit'); // Import AppKit framework

const app = Application.currentApplication();
app.includeStandardAdditions = true;

const iconFileNames = {
	"🔴": "red-circle-apple.png",
	"🟠": "orange-circle-apple.png",
	"🟢": "green-circle-apple.png",
	"⚪": "white-circle-apple.png",
	"🟣": "purple-circle-apple.png",
	"🔵": "blue-circle-apple.png",
	"🟤": "brown-circle-apple.png",
	"⚫": "black-circle-apple.png",
	"🟡": "yellow-circle-apple.png",
  };

/** @type {AlfredRun} */
// biome-ignore lint/correctness/noUnusedVariables: Alfred run
function run() {
	const tot = Application("Tot");
	tot.includeStandardAdditions = true;

	// DOCS colors are customizable: https://support.iconfactory.com/kb/tot/can-i-customize-the-colors-of-the-dots
	const totIcons = $.getenv("tot_icons").split(/, ?/);

	const showAll = $.getenv("include_empty_dots") === "1"
	let emptyCount = 0;

	const tots = [1, 2, 3, 4, 5, 6, 7].map((dot) => {
		// DOCS https://gist.github.com/chockenberry/d33ef5b6e6da4a3e4aa9b07b093d3c23
		const content = tot.openLocation(`tot://${dot}/content`);
		const allLines = content.split(/\r\n|\n|\r|\u2028|\u2029/)
		const nonEmptyLines = content.split(/\r\n|\n|\r|\u2028|\u2029/).filter(line => line.trim() !== "")
		const emptyTot = nonEmptyLines.length === 0;
		if (emptyTot && !showAll) {
			emptyCount++;
			return {};
		}
		const firstLine = nonEmptyLines[0];
		const secondLine = nonEmptyLines[1];
		const icon = totIcons[dot - 1] || " · ";

		// construct subtitle
		let subtitle;

		if (emptyTot) {
			subtitle = ""
		} else {
			if (allLines.length === 1) {
				subtitle = "1 line"
			} else {
				if (nonEmptyLines.length >= 2) {
					subtitle = secondLine.trim().slice(0, 70) + ' - ' + allLines.length + ' lines'
				} else {
					subtitle = `${allLines.length} lines`
				}
			}
		}

		// construct icon path
		let iconPath;
		if (emptyTot) {
			iconPath = "./icons/radio-button-apple.png"
		} else {
			if (icon in iconFileNames) {
				iconPath = `./icons/${iconFileNames[icon]}`
			} else {
				iconPath = "./icons/question-mark.png"
			}
		}

		/** @type {AlfredItem} */
		const item = {
			title: `${emptyTot ? "Empty" : firstLine.trim()}`,
			subtitle: subtitle,
			match: firstLine + " " + secondLine,
			arg: dot.toString(),
			icon: {
				path: iconPath
			},
			mods: {
				ctrl: { 
					valid: !emptyTot
				}, // delete
				alt: {
					arg: content, 
					valid: !emptyTot
				}, // copy
				cmd: {
					arg: "", 
					subtitle: "Append “" + app.theClipboard().toString().slice(0, 100).trim() + "”", 
					variables: { selected_dot: dot } 
				}, // append
			},
		};
		return item;
	});

	// guard: all tots are empty
	if (emptyCount === 7) {
		/** @type {AlfredItem[]} */
		tots.push({ title: totIcons[0] + " New Tot", arg: "" });
	}

	return JSON.stringify({
		items: tots,
		rerun: 0.2, // so switching keywords works
	});
}

// function toUnicodeEscape(char) {
// 	const code = char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
// 	return "\\u" + code;
// }