import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SchemaShare = require('../public/schema_share.js');

test('parseSchemaView accepts known sample+format, rejects junk', () => {
  assert.deepEqual(
    SchemaShare.parseSchemaView('?sample=auth&format=json-schema'),
    { sample: 'auth', format: 'json-schema' }
  );
  assert.equal(SchemaShare.parseSchemaView('?sample=evil&format=xml'), null);
  assert.deepEqual(SchemaShare.parseSchemaView('?sample=crm'), { sample: 'crm' });
  assert.deepEqual(SchemaShare.parseSchemaView('?format=prisma'), { format: 'prisma' });
  assert.equal(SchemaShare.parseSchemaView(''), null);
});

test('buildSchemaQuery round-trips through parseSchemaView', () => {
  const o = { sample: 'social', format: 'graphql' };
  assert.deepEqual(SchemaShare.parseSchemaView(SchemaShare.buildSchemaQuery(o)), o);
});

test('buildSchemaQuery drops invalid values silently', () => {
  assert.equal(SchemaShare.buildSchemaQuery({ sample: 'nope', format: 'xml' }), '');
  assert.ok(SchemaShare.buildSchemaQuery({ sample: 'saas' }).includes('sample=saas'));
});

test('allowlist keys match the studio controls', () => {
  assert.deepEqual(SchemaShare.SAMPLE_KEYS, ['ecommerce', 'auth', 'social', 'saas', 'crm']);
  assert.deepEqual(SchemaShare.FORMATS, ['auto', 'sql', 'json-schema', 'typescript', 'graphql', 'prisma']);
});
