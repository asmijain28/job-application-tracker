/** Stops the in-memory MongoDB started by globalSetup (if any). */
export default async function globalTeardown() {
  if (globalThis.__MONGOD__) await globalThis.__MONGOD__.stop();
}
