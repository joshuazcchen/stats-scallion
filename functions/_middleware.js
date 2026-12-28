// Copyright (c) 2026 Joshua Chen.
// SPDX-License-Identifier: LicenseRef-MITNC-1.0

export async function onRequest(context) {
	const response = await context.next();
	const type = response.headers.get("content-type") || "";
	const parts = new URL(context.request.url).pathname.split("/").filter(Boolean);
	if (!type.includes("text/html") || parts.length < 2) return response;

	let object;
	try {
		object = decodeURIComponent(parts.slice(0, -1).join("/")).replace(/_/g, " ");
	} catch { return response; }

	return new HTMLRewriter()
		.on('meta[property="og:title"]', {
			element(el) { el.setAttribute("content", "Live stats for " + object); },
		})
		.transform(response);
}