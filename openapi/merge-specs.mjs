#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const docsApi = resolve(root, '..', 'docs', 'api')

function load(path) {
  const raw = readFileSync(path, 'utf8')
  try {
    return JSON.parse(raw)
  } catch {
    // openapi.yaml uses JS object literal syntax (single quotes, trailing commas)
    return new Function('return (' + raw + ')')()
  }
}

const identity = load(resolve(__dirname, 'openapi.yaml'))
const core = load(resolve(docsApi, 'core.openapi.json'))
const notification = load(resolve(docsApi, 'notification.openapi.json'))
const wishlist = load(resolve(docsApi, 'wishlist.openapi.json'))

const merged = {
  openapi: '3.0.0',
  info: { title: 'Emtedad API', version: '1.0.0' },
  paths: {},
  components: { schemas: {} },
}

for (const spec of [identity, core, notification, wishlist]) {
  for (const [path, methods] of Object.entries(spec.paths || {})) {
    if (!merged.paths[path]) merged.paths[path] = {}
    Object.assign(merged.paths[path], methods)
  }
  for (const [name, schema] of Object.entries(spec.components?.schemas || {})) {
    if (!merged.components.schemas[name]) {
      merged.components.schemas[name] = schema
    }
  }
}

writeFileSync(resolve(__dirname, 'openapi.yaml'), JSON.stringify(merged, null, 2) + '\n')

const pathCount = Object.keys(merged.paths).length
const schemaCount = Object.keys(merged.components.schemas).length
console.log(`Merged: ${pathCount} paths, ${schemaCount} schemas`)
