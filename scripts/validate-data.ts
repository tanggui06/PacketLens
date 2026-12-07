/**
 * C0 placeholder for the protocol-data validator.
 *
 * Full V-01…V-14 validation starts in C1, when the first protocol dataset
 * exists. Keeping this entry point green now lets the C0 commit gate use
 * `npm run validate:data` without pretending that validation is complete.
 */

const protocolCount = 0;

if (protocolCount === 0) {
  console.log('validate:data — no protocol data in C0; V-01…V-14 deferred to C1.');
  process.exit(0);
}

console.log(
  `validate:data — ${protocolCount} protocol dataset(s) found; validator not implemented yet.`,
);
process.exit(0);
