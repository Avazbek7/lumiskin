// The public address on pages.dev. It hands every request to the "lumiskin" Worker (src/),
// which holds the site and the chat, so updating the Worker updates this address too.
export default { fetch: (request, env) => env.SITE.fetch(request) };
