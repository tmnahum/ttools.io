// Keep downloads in sync with the signed release on the original site.
const files = new Set([
    "", "downloads.js", "privacy.html", "ttweaks.zip", "ttweaks-firefox.zip", "ttweaks.crx",
])

export async function onRequest({ request }) {
    const url = new URL(request.url)
    if (url.pathname === "/ttweaks") {
        url.pathname += "/"
        return Response.redirect(url, 308)
    }
    const file = url.pathname.slice("/ttweaks/".length)
    if (!files.has(file)) return new Response(null, { status: 404 })
    if (!["GET", "HEAD"].includes(request.method)) {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } })
    }

    const origin = new URL("https://ttweaks.remoth.net/" + file)
    origin.search = url.search
    const response = await fetch(origin, { method: request.method, redirect: "manual" })
    if (file || !response.ok || request.method === "HEAD") return response

    return new HTMLRewriter().on('a[href^="/ttweaks"]', {
        element(link) {
            link.setAttribute("href", "/ttweaks" + link.getAttribute("href"))
        },
    }).transform(response)
}
