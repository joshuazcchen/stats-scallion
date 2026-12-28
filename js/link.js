// Copyright (c) 2026 Joshua Chen.
// SPDX-License-Identifier: LicenseRef-MITNC-1.0

export const DEFAULT_OBJECT = "scallions";


const EPOCH = Date.UTC(2026, 11, 25);

const FIELDS = [["c", ""], ["s", 0], ["r", 1], ["u", "kg"], ["d", 2], ["o", "of"], ["w", "Mass"]];
const SEP = "\x1f";
const BLANK = "\x00";

function to_b64(str) {
	const bytes = new TextEncoder().encode(str);
	return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function from_b64(str) {
	const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
	return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

function pack(data) {
	const sec = Math.floor((Date.now() - EPOCH) / 1000);
	const slots = FIELDS.map(([key, def]) => (data[key] === def ? "" : data[key] === "" ? BLANK : String(data[key])));
	while (slots.length && !slots.at(-1)) slots.pop();
	return [sec.toString(36), ...slots].join(SEP);
}

function unpack(text) {
	if (text.startsWith("{")) return JSON.parse(text);
	if (text.startsWith("[")) {
		const [w, c, u, s, r, d, o, sec] = JSON.parse(text);
		return { w, c, u, s, r, d, o, t: EPOCH + sec * 1000 };
	}

	const [time, ...slots] = text.split(SEP);
	const data = { t: /^-?[0-9a-z]+$/.test(time) ? EPOCH + parseInt(time, 36) * 1000 : NaN };
	FIELDS.forEach(([key, def], i) => {
		const slot = slots[i];
		if (!slot) data[key] = def;
		else if (slot === BLANK) data[key] = "";
		else data[key] = typeof def === "number" ? Number(slot) : slot;
	});
	return data;
}
	 

export function make(object, data) {
	const slug = encodeURIComponent(object.replace(/\s+/g, "_"));
	return location.origin + "/" + slug + "/" + to_b64(pack(data));
}

export function parse(path) {
	const parts = path.split("/").filter(Boolean);
	if (parts.length < 2) return null;
	try {
		const data = unpack(from_b64(parts.pop()));
		if (![data.s, data.r, data.t].every(Number.isFinite)) return null;
		const object = decodeURIComponent(parts.join("/")).replace(/_/g, " ");
		return { object, data };
	} catch { return null; }
}
