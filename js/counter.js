// Copyright (c) 2026 Joshua Chen.
// SPDX-License-Identifier: LicenseRef-MITNC-1.0

const num_el = document.getElementById("num");
const value_el = document.getElementById("value");
const raw_el = document.getElementById("raw");

const MAX_CHARS = 20;

function format(data, since) {
	const total = data.s + ((Date.now() + Math.random() - since) / 1000) * data.r;
	const digits = Math.min(10, Math.max(0, Math.floor(data.d) || 0));
	const value = digits ? total : (data.r < 0 ? Math.ceil(total) : Math.floor(total));
	const text = value.toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: "negative" });

	const too_long = text.length + data.u.length + 1 > MAX_CHARS;
	if (!too_long || Math.abs(value) < 1e6 || !Number.isFinite(value)) {
		raw_el.textContent = "";
		return text;
	}

	raw_el.textContent = BigInt(Math.trunc(value)).toLocaleString("en-GB") + " " + data.u;

	const [expo, power] = value.toExponential(2).split("e+");
	return expo + "\u00a0×\u00a010^" + power;
}

const still = window.matchMedia("(prefers-reduced-motion: reduce)");

function make_cell() {
	const cell = document.createElement("span");
	cell.className = "digit";
	cell.append(document.createElement("span"), document.createElement("span"));
	return cell;
}

function roll(cell, char, dir, slide) {
	const [next, prev] = cell.children;
	if (next.textContent === char) return;
	prev.textContent = next.textContent;
	next.textContent = char;

	const now = performance.now();
	const timing = { duration: Math.min(300, now - (cell.changed || 0)), easing: "ease-out" };
	cell.changed = now;
	for (const anim of cell.getAnimations({ subtree: true })) anim.cancel();
	if (!slide || still.matches) {
		prev.textContent = "";
		return;
	}
	next.animate([{ transform: `translateY(${dir * 100}%)` }, { transform: "none" }], timing);
	prev.animate([{ transform: "none" }, { transform: `translateY(${dir * -100}%)` }], timing);
}

function show(marked, dir) {
	const raised = marked.indexOf("^");
	const text = marked.replace("^", "");
	while (value_el.children.length < text.length) value_el.prepend(make_cell());
	while (value_el.children.length > text.length) value_el.firstChild.remove();
	const dot = text.includes(".") ? text.indexOf(".") : text.length;
	[...text].forEach((char, i) => {
		const cell = value_el.children[i];
		cell.classList.toggle("power", raised >= 0 && i >= raised);
		roll(cell, char, dir, i < dot);
	});
}

function fit() {
	num_el.style.fontSize = "9vw";
	const over = num_el.scrollWidth / num_el.clientWidth;
	if (over > 1) num_el.style.fontSize = 9 / over + "vw";
}

export function draw(data, since) {
	show(format(data, since), data.r < 0 ? -1 : 1);
	fit();
}
