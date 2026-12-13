# dsh-plugin-release-skill

Publish a DSH plugin end to end — preflight, npm, GitHub Release and community market PRs — as one installable skill.

The package bundles the `dsh-plugin-release` skill and registers it on `ctx.skills` when the bundle loads, so the agent gets the full release runbook without adding anything to your workspace.

## Install

```sh
dsh plugin add dsh-plugin-release-skill
```

The profile must mount the skill registry (`@deepseek-ai/dsh-skill`, normally part of every shipped profile); the plugin injects `skills` and stays unloaded where that service is absent.

## Use

Ask in plain language — "上传这个插件", "发布插件", "publish this plugin" — or load it by name:

```
/skill dsh-plugin-release
```

The skill covers: scope and version decisions, offline acceptance (pack preview, `node --check`, tests), install verification in a throwaway profile, npm publish with integrity checks, GitHub Release by tag and target commit, and the three community market submissions (awesome-dsh-plugin, Oh-My-DSH, dsh-plugin-radar). It also documents resume-after-partial-failure.

## Rank note

The bundled skill registers at rank 600. A skill with the same name in `<project>/.dsh/skills` (rank 100) or your user skill directory wins locally, which is intentional: project-specific instructions override the packaged copy.

## Links

- npm: https://www.npmjs.com/package/dsh-plugin-release-skill
- repository: https://github.com/yichen-x32/dsh-plugin-release-skill
- releases: https://github.com/yichen-x32/dsh-plugin-release-skill/releases

## License

MIT
