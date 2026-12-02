/**
 * Schema Illustrator shareable view links (pure, no DOM).
 *
 * Encodes the sample + format into a shareable query string
 * (?sample=&format=) and parses it back with strict allowlists.
 * Prefill only — pure client-side render, never touches the network.
 *
 * UMD: works as window.SchemaShare in the browser and as a CommonJS module
 * under node for unit tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SchemaShare = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SAMPLE_KEYS = ['ecommerce', 'auth', 'social', 'saas', 'crm'];
  var FORMATS = ['auto', 'sql', 'json-schema', 'typescript', 'graphql', 'prisma'];

  function parseSchemaView(search) {
    var p;
    try {
      p = new URLSearchParams(search || '');
    } catch (e) {
      return null;
    }
    var out = {};
    if (p.has('sample')) {
      var s = p.get('sample');
      if (SAMPLE_KEYS.indexOf(s) >= 0) out.sample = s;
    }
    if (p.has('format')) {
      var f = p.get('format');
      if (FORMATS.indexOf(f) >= 0) out.format = f;
    }
    return Object.keys(out).length ? out : null;
  }

  function buildSchemaQuery(o) {
    var p = new URLSearchParams();
    o = o || {};
    if (SAMPLE_KEYS.indexOf(o.sample) >= 0) p.set('sample', o.sample);
    if (FORMATS.indexOf(o.format) >= 0) p.set('format', o.format);
    return p.toString() ? '?' + p.toString() : '';
  }

  return {
    SAMPLE_KEYS: SAMPLE_KEYS,
    FORMATS: FORMATS,
    parseSchemaView: parseSchemaView,
    buildSchemaQuery: buildSchemaQuery
  };
}));
