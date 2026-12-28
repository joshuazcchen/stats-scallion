// Copyright (c) 2026 Joshua Chen.
// SPDX-License-Identifier: LicenseRef-MITNC-1.0

export const DEFAULT_OBJECT = "scallions";

function to_b64(obj) {
	const bytes = new TextEncoder().encode(JSON.stringify(obj));
	return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function from_b64(str) {
	const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
	return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}

export function make(object, data) {
	const slug = encodeURIComponent(object.replace(/\s+/g, "_"));
	return location.origin + "/" + slug + "/" + to_b64({ ...data, t: Date.now() });
}

export function parse(path) {
	const parts = path.split("/").filter(Boolean);
	if (parts.length < 2) return null;
	try {
		const data = from_b64(parts.pop());
		if (![data.s, data.r, data.t].every(Number.isFinite)) return null;
		const object = decodeURIComponent(parts.join("/")).replace(/_/g, " ");
		return { object, data };
	} catch { return null; }
}
