/**
 * Bundled `dsh-plugin-release` skill provider.
 *
 * The package ships one skill that walks an agent through publishing a DSH
 * plugin: preflight, npm publish, GitHub Release and community market PRs.
 * Loading this bundle registers the provider on `ctx.skills`; no other
 * service is touched.
 *
 * @module dsh-plugin-release-skill
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** npm package name; also the Cordis plugin id and the provider name. */
const PKG = 'dsh-plugin-release-skill'
/** Skill id addressed through the catalog, the `skill` tool and `/dsh-plugin-release`. */
const SKILL = 'dsh-plugin-release'
/** Matches the YAML frontmatter the packaged `SKILL.md` starts with. */
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u
/** Kebab-case skill-name grammar enforced by the registry. */
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u
/**
 * Equal to `BUNDLED_SKILL_RANK` in `@deepseek-ai/dsh-skill` (600). Inlined so
 * the plugin stays dependency-free: a separately installed copy of that package
 * could differ from the one the host loaded.
 */
const BUNDLED_RANK = 600

const ENTRY = new URL('./skills/' + SKILL + '/SKILL.md', import.meta.url)
const RESOURCE_BASE = {
  kind: 'directory',
  path: fileURLToPath(new URL('./skills/', import.meta.url)),
}

/**
 * Read `name` and `description` from the skill's YAML frontmatter.
 *
 * The frontmatter is intentionally minimal (two scalar keys), so this parses
 * `key: value` lines instead of pulling in a YAML dependency.
 *
 * @param raw - the full `SKILL.md` text.
 * @returns the parsed skill name and description, plus the body.
 * @throws when the frontmatter is missing, or either key is absent or invalid.
 */
function parseFrontmatter(raw) {
  const match = FRONTMATTER.exec(raw)
  if (match === null) throw new Error(PKG + ': ' + SKILL + '/SKILL.md has no YAML frontmatter')
  const fields = new Map()
  for (const line of match[1].split(/\r?\n/u)) {
    const separator = line.indexOf(':')
    if (separator > 0) fields.set(line.slice(0, separator).trim(), line.slice(separator + 1).trim())
  }
  const name = fields.get('name')
  const description = fields.get('description')
  if (name === undefined || !SKILL_NAME.test(name)) {
    throw new Error(PKG + ': ' + SKILL + '/SKILL.md needs a kebab-case skill name')
  }
  if (description === undefined || description === '') {
    throw new Error(PKG + ': ' + SKILL + '/SKILL.md needs a description')
  }
  return { name, description, body: raw.slice(match[0].length).trim() }
}

const parsed = parseFrontmatter(readFileSync(ENTRY, 'utf8'))

const CANDIDATE = {
  name: parsed.name,
  description: parsed.description,
  invocation: { modelInvocable: true, userInvocable: true },
  provider: PKG,
  source: 'bundled',
  rank: BUNDLED_RANK,
  locator: ENTRY,
  resourceBase: RESOURCE_BASE,
}

const provider = {
  name: PKG,
  list: () => Promise.resolve([CANDIDATE]),
  get: () => Promise.resolve({
    name: CANDIDATE.name,
    description: CANDIDATE.description,
    invocation: CANDIDATE.invocation,
    provider: CANDIDATE.provider,
    source: CANDIDATE.source,
    resourceBase: RESOURCE_BASE,
    content: parsed.body,
  }),
}

/** Cordis plugin name. */
export const name = PKG
/** Service required by the bundled provider. */
export const inject = ['skills']

/** Register the bundled `dsh-plugin-release` provider on `ctx.skills`. */
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}

/** The bundled provider object, exposed for tests. */
export const bundledProvider = provider
