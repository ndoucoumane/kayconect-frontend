#!/usr/bin/env node
/**
 * Met à jour l'instantané du contrat de l'API à partir de la spécification OpenAPI du backend.
 * Usage : npm run contract:update [-- http://localhost:8080]
 *
 * L'instantané (opérations, champs de requête autorisés, types de réponse hors JSON) est versionné : le test
 * src/services/api/api-contract.test.ts vérifie chaque appel du frontend contre lui.
 */
import { writeFileSync } from 'node:fs';

const base = (
  process.argv[2] ??
  process.env.KAYCONNECT_API_ORIGIN ??
  'http://localhost:8080'
).replace(/\/$/, '');
const response = await fetch(`${base}/v3/api-docs`);
if (!response.ok) {
  console.error(`Spécification introuvable sur ${base}/v3/api-docs (HTTP ${response.status}).`);
  process.exit(1);
}
const spec = await response.json();

/** Propriétés d'un schéma JSON (références et compositions résolues). */
function properties(schema, seen = new Set()) {
  if (!schema) return null;
  if (schema.$ref) {
    if (seen.has(schema.$ref)) return [];
    seen.add(schema.$ref);
    return properties(spec.components.schemas[schema.$ref.split('/').pop()], seen);
  }
  if (schema.allOf) return schema.allOf.flatMap((part) => properties(part, seen) ?? []);
  if (schema.type === 'object' || schema.properties) return Object.keys(schema.properties ?? {});
  return null;
}

const operations = [];
for (const [path, item] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(item)) {
    const json = operation.requestBody?.content?.['application/json']?.schema;
    const fields = properties(json);
    // Types de réponse hors JSON (image, CSV, vCard…) : l'en-tête Accept doit en faire partie.
    const produces = [
      ...new Set(
        Object.values(operation.responses ?? {}).flatMap((reply) =>
          Object.keys(reply.content ?? {}),
        ),
      ),
    ].filter((type) => type !== '*/*' && !type.includes('json'));
    operations.push({
      method: method.toUpperCase(),
      path,
      ...(fields ? { requestFields: [...new Set(fields)].sort() } : {}),
      ...(produces.length > 0 ? { produces: produces.sort() } : {}),
    });
  }
}
operations.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));

const target = new URL('../src/services/api/__contract__/openapi-operations.json', import.meta.url);
writeFileSync(
  target,
  `${JSON.stringify({ source: `${spec.info.title} ${spec.info.version}`, operations }, null, 2)}\n`,
);
console.log(`${operations.length} opérations enregistrées depuis ${base}.`);
