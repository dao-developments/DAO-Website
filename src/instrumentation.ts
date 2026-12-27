/* The first visit to a forwarded address got its new address written twice in the answer (Next 15 adds the kept headers to the
   ones already set), which some browsers refuse. The second one is left out. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { ServerResponse } = await import('node:http'), add = ServerResponse.prototype.appendHeader;
  ServerResponse.prototype.appendHeader = function (name, value) { return name.toLowerCase() === 'location' && this.hasHeader('location') ? this : add.call(this, name, value); };
}
