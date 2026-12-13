---
name: dsh-plugin-release
description: 用户说「上传这个插件」「上传插件」「发布插件」「发版」「提交插件市场」「收录到市场」或 publish/release a DSH plugin 时使用。支持发布前检查、npm、GitHub Release、社区 PR、自托管源和失败续跑。
---

# DSH 插件发布与续跑

先列出目标：插件目录 | 包名@版本 | registry 与 dist-tag | owner/repo 与分支 | 渠道 | 只检查/执行。以下尖括号是待替换的参数，不能原样执行。

## 1. 确定范围
- 优先使用指定路径；否则用 OPS 查找 plugins/、projects/dsh-plugins/ 和工作区顶层各项目的 package.json，按 name 和 dsh 元数据匹配，不按目录名猜。候选不唯一时列出差异，不发布。
- 只检查：只读清单和配置，可做下方禁脚本的打包预览；不改版本、不执行项目代码、不写远端。只提交市场：复用已有可安装版本，跳过发包和建 Release。只发 GitHub 不顺带发 npm，反之亦然。目标或公开范围不清时先给预检结果和待定项。
- 命名先定死：用 `npm.cmd view "<包名>" version` 或直接取 `https://registry.npmjs.org/<包名>` 预检包名。名称已被占用时改名的代价会传导到仓库名、市场条目文件名与已开的 PR，必须在动手前改名；`npm view` 报 EPERM、缓存或 DNS 错误都不等于“不存在”。
- 读取 README、发布约定、CI、scripts、private、publishConfig、repository、engines、files、main/exports、dsh 和已有目录源。版本必须有效且符合请求，不自动升版。private:true 禁发 npm，不移除标志，不据此推断可公开源码。缺许可证或公开授权不明时先停公开分发。
- Windows 优先 npm.cmd。先查 node、git、gh、dsh.cmd 的可用性；仅检查所选渠道。DSH 不在 PATH 时用 OPS 在本机 LocalAppData 下定位 Programs/DeepSeek Harness/resources/runtime/cli/bin/dsh.cmd，路径加引号。用 dsh.cmd plugin --help 核实转发参数，无需全局 pnpm。Git 缺失或 helper 报 no shell found 时查 ~/.dsh/dsh-ops/shells 下的 winuxcmd/usr/bin/git.exe，仅修正子进程 Windows PATH。网络故障分域名复测，GitHub 网页不可达可尝试 gh api；不关闭 TLS 或吊销检查。

## 2. 本地验收
1. 核对 Git 根、工作树、暂存区、远端归属和目标分支；不把父工作区当插件仓库。检查拟公开历史、差异和包内文件有无密钥、.env、.npmrc、日志、个人路径、.dsh-scratch 和无关产物。只报风险位置，不回显凭证、完整配置或带认证的 URL。异常改动、远端不符先停。
2. npm.cmd pack --dry-run --json --ignore-scripts 预览。按声明核对导出、运行时依赖、dsh.bundle.patch 指向的补丁和补丁引用；有 dsh.client 才检查对应客户端要求。例：ctxbudget 要带 lib，picker 有客户端，locale/icon 按实际导出检查。不要要求所有插件都有 dist 或固定六个文件。
3. 执行发布时先审阅构建、测试和生命周期脚本，按项目约定构建、对实际 JS 入口运行 node --check，执行项目测试；没有 test 脚本时查 README 和 test/，如 ctxbudget 的 node --test。检查退出码、失败数和跳过项，不匹配固定末行。缺测试说明替代验证；关键检查失败不发布。
4. 需要安装包时在插件根运行 npm.cmd pack --json --pack-destination "<独立输出目录>"，记录 filename、integrity、files；复核最终文件清单和构建后差异。只使用本次验过的 tgz。项目要求 zip 才构建并核对。源码或包变化后重新验收。

## 3. 安装验证（发布前后复用）
对可信本地产物先验证一次；发布后换全新 profile，用精确包名@版本或实际下载的 tgz 再验。每次使用未占用的短名称，不用 desktop、不改 link:、不启动第二个 web。

    dsh.cmd plugin --profile <临时名> add "<绝对tgz路径或包名@版本>"
    dsh.cmd plugin --profile <临时名> list --depth 0
    dsh.cmd --profile <临时名> --dump-config
    dsh.cmd plugin --profile <临时名> remove "<包名>"

核对版本；有 bundle 时只提取预期插件 ID 是否出现，不输出整份配置。安装成功不等于 UI 或功能通过，按项目另做冒烟验证。无论结果如何仅移除本次装入的包，记录残留。遇 pnpm 新包等待期，标注远端待复验，不降低全局安全设置。验证失败暂停依赖它的分发。

## 4. 只执行选定渠道
先核实账号和远端已有状态。检查推送或 tag 是否触发自动发布；有 CI 发布时仅走既定路径并核验，不再手动重复发包。组合发布时先固定已验提交，再发包、核验、发布 Release，最后提交目录。

**源码**：用 gh api user --jq .login 核对身份。仅明确要求新建才初始化独立仓库或创建指定可见性的远端。按路径暂存、审查差异、提交并正常推送到约定分支，核对远端 SHA。禁止强推、重写已有 tag 或整工作区暂存。需要社区发现时按规则添加 dsh-plugin、deepseek-harness topics。

**npm**：下列命令都显式附加 --registry "<已核实地址>"，核对 scope、publishConfig 和账号。只使用既有安全认证，缺登录或需要 OTP 时停下由用户本机处理。

    npm.cmd whoami
    npm.cmd view "<包名>@<版本>" version dist.integrity dist.tarball --json
    npm.cmd publish "<已验tgz>" --tag "<渠道>"
    npm.cmd view "<包名>@<版本>" version dist.integrity dist.tarball --json
    npm.cmd view "<包名>" dist-tags --json

以上是决策顺序，不整段执行。仅确认版本不存在且有发布权限才 publish；公开 scoped 包按需加 --access public。预发布用约定的非 latest 标签。已有版本摘要相同则跳过发布，不同或无法确认则停；鉴权失败或超时不等于不存在。发布后比对摘要、标签和下载地址，再执行第 3 节。只有占位版或待审批状态不算成功，禁止盲重试。

**Release**：先查远端 tag 对应提交及 gh release view <tag> -R <仓库>。已有 tag 指向不同提交则停；不存在且允许创建时用 gh release create <tag> -R <仓库> --target <已推送SHA> --notes-file <说明文件>，按需追加确切附件路径和 --prerelease。已有 Release 只补缺失附件，不覆盖同名资产。用 gh release view <tag> -R <仓库> --json url,tagName,isDraft,assets 核实并验证下载；草稿不算公开。gh 子命令不可用时用 gh api 查询 releases/tags/<tag> 后再决定是否补建。

## 5. 自托管与市场
- 自托管：在提交前准备索引，发布后验证。沿用现有 plugins.json 位置和消费端格式，核对 name、updated、categories、plugins 中的名称、url、category 和双语说明。picker 根索引用 npm 字段，tidy 的 dist 索引用相对 tarball；后者须连同同目录 tgz 一起分发。按实际索引地址解析并验证安装目标，不猜 Raw 路径，不手拼 npm 下载链接。
- 市场：逐个核对上游、默认分支、贡献说明、PR 模板、现有条目和历史 PR。候选：awesome-dsh-plugin（先确认所有者，data/plugins/<owner>__<name>.yml）、like-study1/Oh-My-DSH（data/curated.json 的 overrides）、AdamPlatin123/dsh-plugin-radar（PLUGINS.md 单插件表）。按当前分类、顺序和验证要求最小修改，不虚报测试等级。已收录无需改动则跳过，已有开放 PR 则复用。
- 有干净克隆可走分支提交；否则 gh repo fork <上游> --clone=false，等待 fork 可用。以最新上游默认分支 SHA 在 fork 的 git/refs 建专用分支；读取该分支目标文件和 blob SHA。构造 UTF-8 JSON，含 message、branch、content（完整文件 Base64），更新带 sha，新建省略 sha。用 gh api -X PUT repos/<fork>/contents/<路径> --input <临时JSON>，冲突重读重算。核对 diff 后 gh pr create -R <上游> --head <账号>:<分支> --base <默认分支> --title "<标题>" --body-file <正文>。用 gh api repos/<上游>/pulls/<编号> 复核链接、提交和状态；已提 PR 不等于已收录。临时文件放仓库外。

## 6. 交付与恢复
逐项列出：目标 | 已验证/待审核/受阻/跳过 | 版本、摘要、提交或链接 | 下一步。给出实际可用的安装命令、测试范围和未验证项。部分失败保留已成功结果；续跑先查远端版本、tag、附件及 PR，只补缺项。不要自动撤包、删远端或为市场失败重发 npm。仅按项目约定更新发布文档。

## 7. 环境陷阱速查

以下是实际发布时反复撞到的坑，按发生位置列。命中即按对应处理，不要临场发明新流程。

- **tgz 路径必须带前缀**：`npm.cmd publish tmp/<file>.tgz` 会把裸相对路径当成 git 依赖，去连 `ssh://git@github.com/tmp/...` 后失败。一律写 `./tmp/<file>.tgz` 或绝对路径，并显式附 `--access public --tag <渠道>`。
- **staged 占位不算失败**：新包首次发布会进入 staged 流程，根文档可能先返回 `0.0.0-stage`。判定标准是取 `https://registry.npmjs.org/<包名>/<版本>`，`dist.shasum`/`dist.integrity` 与本地产物一致即已上线；404 或摘要不符则等待复验，禁止重发。
- **npm 缓存不可写**：Windows 上 `npm view`/`pack` 可能因写 `%LocalAppData%\npm-cache\_cacache\tmp` 报 EPERM。给命令加 `--cache <工作区内目录>` 重试，仍失败就直连 registry JSON；不要因此改全局 npm 配置，也不要把缓存错误当成“包或版本不存在”。
- **测试进程受限**：沙箱里 `node --test` 起子进程可能直接 EPERM。改为直接执行测试文件（`node test/<name>.test.mjs`）并记录这处替换；跑不起来不能写成测试通过。
- **安装验证越出工作区**：`plugin --profile <名> add` 需要写 `~/.dsh/profiles/<名>`，workspace 沙箱通常拒绝。这是验证必需的外部写入，先申请权限；若被拒，标注“安装验证未完成”，不要让发布继续。
- **remove 输出会骗人**：`remove` 打印 “Already up to date” 时依赖树里仍可能列着包。用 `list --depth 0` 复核并记录残留。
- **CLI 包装脚本的引号**：`dsh.cmd` 在参数含空格路径时可能拆错引号（报 `'...\DeepSeek' is not recognized`）。冒烟验证改为在 node 里直接 import 已安装包，核对 `version`、provider 名、skill 名与 rank。
- **git 身份与网络**：建 tag 报 `Committer identity unknown` 时设仓库级 `user.name`/`user.email`；`git push` 到 443 超时但 `gh api` 正常时，用 gh API 建分支、补 tag 引用、发 Release，并在交付清单标注本地远端待复测，不重写已有 tag。
- **市场字段照抄上游**：awesome 的 `data/plugins/<owner>__<repo>.yml` 必填 `url`（https://github.com/owner/repo）、`name`（owner/repo）、`category`（既有枚举，技能类用 skill）、`description.en` 单行且以句号结尾，含 `: ` 必须加引号；Oh-My-DSH 只在 `data/curated.json` 的 `overrides` 里按字母序插入 `{category,note,repo}`；radar 往 `PLUGINS.md` 对应分区追加 `插件 | 仓库 | 说明 | 运行级` 一行，未实测的运行级写“待测”。用 `gh api -X PUT` 提交时更新带 `sha`、新建省略 `sha`。
