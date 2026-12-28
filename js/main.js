// Copyright (c) 2026 Joshua Chen.
// SPDX-License-Identifier: LicenseRef-MITNC-1.0

import * as counter from "./counter.js";
import * as link from "./link.js";

const el = (id) => document.getElementById(id);
const word_el = el("word");
const object_el = el("object");
const caption_el = el("caption");
const unit_el = el("unit");
const joiner_el = el("joiner");
const boxes = [word_el, joiner_el, object_el, caption_el, unit_el];

let since = Date.now();
let data = {};

function text_of(box, fallback) { return box.textContent.trim() || fallback; }

function num_of(id, fallback) {
	const value = el(id).value;
	return value === "" ? fallback : Number(value);
}

function set_title(object) { document.title = [data.w, data.o, object].filter(Boolean).join(" "); }

function read_editor() {
	data = {
		w: text_of(word_el, "Mass"),
		c: text_of(caption_el, ""),
		u: text_of(unit_el, ""),
		o: text_of(joiner_el, ""),
		s: num_of("start", 0),
		r: num_of("rate", 1),
		d: num_of("decimals", 2),
	};
	set_title(text_of(object_el, link.DEFAULT_OBJECT));
	counter.draw(data, since);
}

function show_shared(shared) {
	data = { o: "of", ...shared.data };
	since = data.t;
	word_el.textContent = data.w;
	object_el.textContent = shared.object;
	caption_el.textContent = data.c;
	unit_el.textContent = data.u;
	joiner_el.textContent = data.o;
	set_title(shared.object);

	for (const box of boxes) {
		box.removeAttribute("contenteditable");
		box.classList.remove("edit");
	}
	caption_el.parentElement.hidden = !data.c;
	el("settings").hidden = true;
	el("editor").hidden = true;
	el("own").hidden = false;
}

async function copy_text(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		const box = document.createElement("textarea");
		box.value = text;
		document.body.append(box);
		box.select();
		const ok = document.execCommand("copy");
		box.remove();
		return ok;
	}
}

function show_editor() {
	word_el.textContent = "Mass";
	object_el.textContent = link.DEFAULT_OBJECT;
	unit_el.textContent = "kg";
	joiner_el.textContent = "of";

	for (const box of boxes) {
		box.addEventListener("input", () => {
			if (!box.textContent.trim()) box.textContent = "";
			read_editor();
		});
		box.addEventListener("keydown", (event) => {
			if (event.key !== "Enter") return;
			event.preventDefault();
			box.blur();
		});
	}

	el("settings").addEventListener("input", (event) => {
		if (event.target.id === "start") since = Date.now();
		read_editor();
	});

	el("copy").addEventListener("click", async (event) => {
		const ok = await copy_text(link.make(text_of(object_el, link.DEFAULT_OBJECT), data));
		event.target.textContent = ok ? "copied" : "failed";
		setTimeout(() => { event.target.textContent = "copy link"; }, 1500);
	});

	read_editor();
}

const shared = link.parse(location.pathname);
if (shared) show_shared(shared);
else show_editor();

counter.draw(data, since);
setInterval(() => counter.draw(data, since), 50);
