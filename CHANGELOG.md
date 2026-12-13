# Changelog

## 0.2.0 (2026-12-13)

- Add a naming preflight step: verify the npm package name is free before any other work, and treat npm cache/permission errors as unknown rather than absent.
- Document staged publishing: a `0.0.0-stage` placeholder at the package root is not a failure; compare `dist.shasum` / `dist.integrity` of the exact version against the local pack.
- Document the publish path trap: bare relative tarball paths are resolved as git dependencies, so `./tmp/<file>.tgz` or an absolute path is required.
- Add a Windows/sandbox troubleshooting section: unwritable npm cache, `node --test` spawn denials, profile directory permissions, misleading `plugin remove` output, CLI wrapper quoting, git committer identity, and network fallbacks via `gh api`.
- Record the three community market field constraints (awesome yml schema, Oh-My-DSH overrides, radar table) and the `gh api PUT` sha rule.
- Add tests that pin the new guidance so it cannot be dropped silently.

## 0.1.0 (2026-12-13)

- Initial release: bundles the `dsh-plugin-release` skill and registers it on `ctx.skills`.
