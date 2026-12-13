# dsh-plugin-release-skill

把「发布 DSH 插件」做成一个可安装技能：发布前检查、npm 发包、GitHub Release、社区市场 PR 与失败续跑，全流程随插件自动注册到 `ctx.skills`。

## 安装

```sh
dsh plugin add dsh-plugin-release-skill
```

宿主 profile 需要挂载技能注册表（`@deepseek-ai/dsh-skill`，随发行版 profile 默认提供）。插件 inject `skills`，该服务缺席时不会加载。

## 使用

直接用日常说法触发：「上传这个插件」「发布插件」「发版」「提交插件市场」，或按名加载：

```
/skill dsh-plugin-release
```

技能覆盖：范围与版本决策、本地验收（打包预览、`node --check`、测试）、临时 profile 安装验证、npm 发包与 integrity 核对、按 tag 与目标提交发布 GitHub Release，以及三个社区市场投稿（awesome-dsh-plugin、Oh-My-DSH、dsh-plugin-radar），并写明部分失败后的续跑顺序。

## 优先级说明

内置技能注册 rank 为 600。同名技能若出现在 `<项目>/.dsh/skills`（rank 100）或用户技能目录，本地副本优先——这是刻意设计：项目级说明覆盖插件自带版本。

## 链接

- npm：https://www.npmjs.com/package/dsh-plugin-release-skill
- 仓库：https://github.com/yichen-x32/dsh-plugin-release-skill
- Release：https://github.com/yichen-x32/dsh-plugin-release-skill/releases

## 环境陷阱（0.2.0 起写入技能正文）

技能第 7 节把实战中反复出现的坑固化成操作指引：

- 动手前先预检 npm 包名，名称被占用时改名的代价会传导到仓库名与市场条目；
- `npm publish` 的 tgz 必须写 `./tmp/<file>.tgz`，裸相对路径会被当成 git 依赖；
- 新包 staged 发布时根文档的 `0.0.0-stage` 占位不算失败，用具体版本的 `dist.shasum` 与本地 pack 比对；
- Windows 沙箱下 npm 缓存不可写、`node --test` 起子进程被拒、profile 目录越出工作区，都有对应的降级或申请路径；
- `plugin remove` 打印 “Already up to date” 不可信，要用 `list --depth 0` 复核；
- 三个市场的字段约束与 `gh api PUT` 的 sha 规则一并写明。

## 许可证

MIT