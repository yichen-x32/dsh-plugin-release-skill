import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

const mod = await import(new URL('../index.js', import.meta.url))

test('exports the Cordis plugin contract', () => {
  assert.equal(mod.name, 'dsh-plugin-release-skill')
  assert.deepEqual(mod.inject, ['skills'])
  assert.equal(typeof mod.apply, 'function')
})

test('apply registers exactly one provider on ctx.skills', () => {
  const factories = []
  mod.apply({ skills: { registerProvider: (factory) => { factories.push(factory) } } })
  assert.equal(factories.length, 1)
  assert.equal(factories[0]().name, 'dsh-plugin-release-skill')
})

test('candidate carries the expected bundled metadata', async () => {
  const provider = mod.bundledProvider
  const [candidate] = await provider.list()
  assert.equal(candidate.name, 'dsh-plugin-release')
  assert.equal(candidate.rank, 600)
  assert.equal(candidate.source, 'bundled')
  assert.equal(candidate.provider, 'dsh-plugin-release-skill')
  assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true })
  assert.equal(candidate.resourceBase.kind, 'directory')
  assert.match(candidate.resourceBase.path.replace(/[\\/]$/u, ''), /skills$/u)
  assert.ok(candidate.description.length > 20)
})

test('get returns the body without frontmatter', async () => {
  const definition = await mod.bundledProvider.get()
  assert.ok(definition.content.startsWith('# DSH 插件发布与续跑'))
  assert.ok(definition.content.includes('## 1. 确定范围'))
  assert.ok(!definition.content.includes('name: dsh-plugin-release'))
})
