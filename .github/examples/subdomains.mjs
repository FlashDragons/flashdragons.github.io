const sites = new Map([
  ["archive.flashdragon.top", "/archive"],
  ["files.flashdragon.top", "/downloads"],
  ["wiki.flashdragon.top", "/wiki"],
]);
const origin = "https://flashdragon.top";
const shared = /^\/(assets|css|js|json|iframe)\//;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const prefix = sites.get(url.hostname);
    if (!prefix) return new Response("Unknown site", { status: 404 });
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url, 308);
    }
    const target = new URL(origin);
    target.pathname = shared.test(url.pathname) ? url.pathname : prefix + url.pathname;
    target.search = url.search;
    const response = await fetch(target, { method: request.method, redirect: "manual" });
    const location = response.headers.get("Location");
    if (location && [301, 302, 303, 307, 308].includes(response.status)) {
      const next = new URL(location, target);
      if (next.origin === origin && next.pathname.startsWith(prefix + "/")) {
        next.hostname = url.hostname;
        next.pathname = next.pathname.slice(prefix.length);
      }
      return Response.redirect(next, response.status);
    }
    return response;
  },
};
