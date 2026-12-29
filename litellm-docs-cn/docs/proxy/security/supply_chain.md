---
title: 供应链安全
sidebar_label: 供应链安全
description: LiteLLM 如何构建、签名并为 PyPI 包、Docker 镜像与 Helm chart 附加证明，各项校验分别能证明什么，以及升级前如何验证一个发布。
---

# 供应链安全

{/* keep-version-note */}

本页说明 LiteLLM 如何在 PyPI、GHCR、Docker Hub 与 Helm 上构建、签名并发布版本，每一步校验分别能证明与不能证明什么，以及如何在部署或升级之前验证一个制品（artifact）。

## 各项校验能证明与不能证明什么

有效的 PyPI 证明（attestation）或 cosign 签名只能证明某个特定的发布工作流发布过某个制品 digest，并不能证明源码树或构建环境未曾被攻陷。在 [2026 年 10 月 21 日事件](https://docs.litellm.ai/blog/security-incident-oct-21-2026-attack-chain)中，LiteLLM 自己 `main` 分支上的授权发布工作流从一个攻击者控制的 fork 构建了恶意的 `1.107.0` 版本，因此 `1.107.0` 携带了有效的 PyPI Trusted Publishing 溯源信息（provenance）以及当时仍然有效的 cosign 密钥签名。

发布者身份校验（PEP 740 与无密钥 cosign）能拦截利用窃取令牌在发布流水线之外上传的包，这正是 [2026 年 3 月那类攻击](https://docs.litellm.ai/blog/security-update-march-2026)的手法。把 wheel 内容与 `BerriAI/litellm` 中一个经过独立审查的公开 commit 比对，则提供了另一道针对“十月事件式”投毒源码构建的源码完整性校验，但受下文所列排除项的限制。

在生产环境升级之前，请先查阅安全公告，把制品 digest 解析固定一次，验证这个确切的 digest，并把它固定在部署清单里。如果验证失败或应有的证明缺失，就停止升级；在安全的前提下保留上一个已批准的版本，留存制品引用、digest、工具版本与验证输出，并按下文的漏洞披露计划（Vulnerability Disclosure Program）报告疑似篡改。

## 发布架构

校验与发布分属不同的仓库。Pull request 与单元测试在 `BerriAI/litellm` 的隔离环境中运行，接触不到发布凭据。正式发布则由私有的发布仓库 `BerriAI/project-releaser` 执行：它以硬编码方式检出 `BerriAI/litellm` 仓库，确认目标 commit 位于 `BerriAI/litellm` 的某个分支上且所需的 `main` 检查全部通过，随后构建 wheel、sdist、容器镜像与 Helm chart，并使用短时效的 OIDC 身份而非落盘保存的发布密钥完成发布。

已发布的版本标签（`vX.Y.Z`）应保持不可变；`latest`、`main-latest`、`main-stable` 这类滚动容器标签是可变的，绝不能部署到生产环境。请用不可变的 `@sha256:<digest>` 固定容器镜像。

生产发布的审批配置在一个绑定物理设备的专用账号上；日常工程账号均不持有 GitHub 组织所有权；组织审计日志持续流入 Splunk，并对所有者活动、策略覆盖与凭据泄露配置告警。企业级的不可绕过规则集（no-bypass rulesets）仍作为未完成里程碑，跟踪在 [10 月 21 日之后的承诺追踪表](https://docs.litellm.ai/blog/security-changes-after-oct-21-2026#commitments-and-dates)上。

## 制品校验速览

| 制品 | 支持范围 | 签名 / 证明 | CLI 强制的身份 | 验证工具 |
| --- | --- | --- | --- | --- |
| PyPI wheel 与 sdist | Trusted Publishing 发布的版本 | PEP 740 证明（Sigstore + Rekor）；PyPI Trusted Publisher 绑定 `release.yml` / `pypi-publish` | 仓库 `https://github.com/BerriAI/project-releaser` | `pypi-attestations` |
| GHCR 与 Docker Hub 镜像 | `v1.111.0-dev.3` 及之后（自 2026 年 11 月 15 日起，包括 `v1.108.10+` 等回迁补丁版本） | 无密钥 Cosign 签名（Sigstore + Rekor）；Docker Buildx 附加 `provenance: mode=max` 与 `sbom: true` | `https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main` | `cosign verify` |
| Helm chart（`ghcr.io/berriai/litellm/chart/litellm`） | 2026 年 11 月 15 日起发布的版本 | 仅无密钥 Cosign 签名（Sigstore + Rekor）；无 Buildx 溯源信息与 SBOM | `https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main` | `cosign verify` |

## 校验 PyPI 包

LiteLLM 通过 [PyPI Trusted Publishing](https://docs.pypi.org/trusted-publishers/)（PyPI 可信发布）并附带 [PEP 740](https://peps.python.org/pep-0740/) 数字证明来发布 PyPI wheel 与源码分发包（sdist）。PyPI 的 Trusted Publisher 配置把发布绑定到 `BerriAI/project-releaser` 仓库、`release.yml` 工作流与 `pypi-publish` 环境，并在 `https://pypi.org/integrity/litellm/<version>/<filename>/provenance` 提供每个文件的证明束（attestation bundle）。

### 校验 PEP 740 发布者溯源信息

先下载你打算安装的 wheel 或 sdist，再用固定版本的 [`pypi-attestations`](https://github.com/pypi/pypi-attestations) 验证其证明（需要 `uv` / `uvx`，或在 CI 中安装该固定版本的包）：

```bash
uvx pypi-attestations==0.0.32 verify pypi \
  --repository https://github.com/BerriAI/project-releaser \
  litellm-1.115.1-cp310-abi3-manylinux_2_28_x86_64.whl
```

验证通过的制品会打印 `OK: <filename>` 并以退出码 `0` 结束。请把文件名换成目标版本对应的 wheel 或 sdist（例如 `litellm-1.115.1.tar.gz`）。证明缺失或无效都必须视为硬性失败，不要安装该文件。注意 `--repository` 校验的是发布用的 GitHub 仓库，而不是特定的工作流文件名、commit SHA 或源码仓库。

### 将选定的 wheel 文件与公开 Git 标签比对

下游维护者在锁定依赖版本之前审计某个发布时，可以运行下面的脚本：验证 sdist 与 wheel 的 PyPI SHA-256 digest 和 PEP 740 溯源信息，检查 wheel 中是否含有 `.pth` 启动文件，并把 wheel 覆盖到的源码文件与公开的 `BerriAI/litellm` 标签比对。

在采信一次通过的结果之前，请注意该脚本的确切覆盖范围与排除项。它会验证 sdist 与每个选定 wheel 的 SHA-256 和 PEP 740 溯源信息，然后把每个 wheel 与下载下来的 GitHub 标签 tarball 逐一比对（tarball 在验证时拉取；传入 `--tag`，或改与本地审查过的 commit SHA 比对，可以获得更高的保证）。脚本会跳过并单独计数四类它无法验证的内容：位于精确预期路径的 Rust 编译产物（`litellm/rust_bridge/_rust.abi3.so`、`litellm/rust_bridge/_rust.pyd`，以及 musllinux 上捆绑的 `litellm.libs/libgcc_s-*.so.*`）、`litellm/proxy/_experimental/out/` 下构建产出的管理界面（Admin UI）静态导出、`.dist-info/` wheel 元数据，以及 sdist 内容（sdist 只做 SHA-256 与 PEP 740 校验，不做源码 diff）。任何出现在这些精确路径之外的原生二进制文件都会导致校验失败。

<details>
<summary>查看校验脚本（<code>verify_litellm_release.py</code>）</summary>

```python
#!/usr/bin/env python3
"""Verify LiteLLM PyPI PEP 740 provenance and compare covered wheel files with a Git tag.

Prerequisites: Python 3, uv (providing `uvx`).
Usage: python3 verify_litellm_release.py 1.115.1 [--wheel-pattern arm64] [--tag v1.115.1]
"""

import argparse
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
import zipfile

EXPECTED_PUBLISHER_REPO = "https://github.com/BerriAI/project-releaser"
PYPI_ATTESTATIONS_SPEC = "pypi-attestations==0.0.32"
GITHUB_ARCHIVE_URL = "https://github.com/BerriAI/litellm/archive/refs/tags/{tag}.tar.gz"
ALLOWED_UI_PREFIX = "litellm/proxy/_experimental/out/"
ALLOWED_NATIVE_PATHS = {
    "litellm/rust_bridge/_rust.abi3.so",
    "litellm/rust_bridge/_rust.pyd",
    "litellm/rust_bridge/_native.abi3.so",
    "litellm/rust_bridge/_native.pyd",
}
ALLOWED_MUSL_LIB_RE = re.compile(r"litellm\.libs/libgcc_s-[0-9a-f]+\.so\.\d+")
KNOWN_PATH_MAPPINGS = {
    "litellm_cli/__init__.py": "litellm/cli/__init__.py",
    "litellm_cli/main.py": "litellm/cli/main.py",
}


def github_tag_for_version(version: str) -> str:
    m = re.fullmatch(r"(\d+\.\d+\.\d+)\.?(dev|rc|a|b)(\d+)", version)
    if m:
        return f"v{m.group(1)}-{m.group(2)}.{m.group(3)}"
    return f"v{version}"


def is_expected_native_binary(rel: str) -> bool:
    return rel in ALLOWED_NATIVE_PATHS or bool(ALLOWED_MUSL_LIB_RE.fullmatch(rel))


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("version", help="LiteLLM version without leading 'v', e.g. 1.115.1 or 1.115.0rc2")
    parser.add_argument("--tag", help="Override GitHub git tag name (default: derived from version)")
    parser.add_argument("--wheel-pattern", help="Optional substring to filter wheel filenames, e.g. arm64 or win_amd64")
    args = parser.parse_args()

    if not shutil.which("uvx"):
        print("ERROR: `uvx` (from uv) is required to run pinned pypi-attestations.", file=sys.stderr)
        return 1

    version = args.version.lstrip("v")
    tag = args.tag or github_tag_for_version(version)

    with urllib.request.urlopen(f"https://pypi.org/pypi/litellm/{version}/json", timeout=20) as resp:
        urls = json.loads(resp.read().decode("utf-8")).get("urls", [])

    sdist = next((u for u in urls if u["packagetype"] == "sdist"), None)
    wheels = [u for u in urls if u["packagetype"] == "bdist_wheel"]
    if args.wheel_pattern:
        wheels = [u for u in wheels if args.wheel_pattern in u["filename"]]
    if not sdist or not wheels:
        print(f"ERROR: Could not locate sdist and matching wheel(s) for litellm=={version}", file=sys.stderr)
        return 1

    with tempfile.TemporaryDirectory() as tmp:
        tp = pathlib.Path(tmp)
        for label, item in [("sdist", sdist)] + [("wheel", w) for w in wheels]:
            dest = tp / item["filename"]
            urllib.request.urlretrieve(item["url"], dest)
            actual = hashlib.sha256(dest.read_bytes()).hexdigest()
            if actual != item["digests"]["sha256"]:
                raise RuntimeError(f"SHA-256 mismatch for {dest.name}")
            res = subprocess.run(
                ["uvx", "--quiet", PYPI_ATTESTATIONS_SPEC, "verify", "pypi", "--repository", EXPECTED_PUBLISHER_REPO, str(dest)],
                capture_output=True,
                text=True,
            )
            if res.returncode != 0:
                raise RuntimeError(f"PEP 740 verification failed for {dest.name}:\n{res.stdout}\n{res.stderr}")
            print(f"[PASS]      {label} PEP 740 + registry SHA-256: {item['filename']}")

        tag_tar = tp / f"{tag}.tar.gz"
        urllib.request.urlretrieve(GITHUB_ARCHIVE_URL.format(tag=tag), tag_tar)
        git_dir = tp / "git"
        with tarfile.open(tag_tar) as tf:
            tf.extractall(git_dir, filter="data")
        git_root = next(git_dir.iterdir())

        for idx, wheel in enumerate(wheels):
            whl_dir = tp / f"whl_{idx}"
            with zipfile.ZipFile(tp / wheel["filename"]) as zf:
                zf.extractall(whl_dir)

            pth_files, unexpected, diffs = [], [], []
            matched = native_skipped = ui_skipped = dist_info_skipped = 0
            for p in sorted(whl_dir.rglob("*")):
                if not p.is_file():
                    continue
                rel = p.relative_to(whl_dir).as_posix()
                if ".dist-info/" in rel:
                    dist_info_skipped += 1
                    continue
                if rel.endswith(".pth"):
                    pth_files.append(rel)
                    continue
                if is_expected_native_binary(rel):
                    native_skipped += 1
                    continue
                if rel.startswith(ALLOWED_UI_PREFIX):
                    ui_skipped += 1
                    continue
                gpath = git_root / rel
                if not gpath.exists() and rel in KNOWN_PATH_MAPPINGS:
                    gpath = git_root / KNOWN_PATH_MAPPINGS[rel]
                if not gpath.exists():
                    unexpected.append(rel)
                elif p.read_bytes().replace(b"\r\n", b"\n") != gpath.read_bytes().replace(b"\r\n", b"\n"):
                    diffs.append(rel)
                else:
                    matched += 1

            if pth_files or unexpected or diffs:
                print(f"[FAIL]      {wheel['filename']} vs tag {tag}: pth={pth_files} unexpected={unexpected[:10]} diffs={diffs[:10]}")
                return 1
            print(f"[PASS]      {wheel['filename']} vs tag {tag}: {matched} covered files match (CRLF normalized), 0 .pth files")
            print(f"[SKIPPED]   {wheel['filename']}: {native_skipped} expected native bin(s), {ui_skipped} generated UI files, {dist_info_skipped} .dist-info files")
        print("[UNCHECKED] sdist file contents, package completeness, and transitive dependencies")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

</details>

## 校验 Docker 镜像与 Helm chart

自 2026 年 11 月 15 日的 `v1.111.0-dev.3` 起发布的容器镜像（包括 `v1.108.10` 及之后的回迁补丁版本）都使用无密钥（keyless）[cosign](https://docs.sigstore.dev/cosign/) 签名，并以 Docker Buildx 的 `provenance: mode=max` 与 `sbom: true` 构建。`ghcr.io/berriai/litellm/chart/litellm` 处的 OCI Helm chart 仅使用无密钥 cosign 签名，不携带 Buildx 溯源信息或 SBOM（软件物料清单）附件。

先解析一次镜像 digest，验证这个不可变的 digest，然后部署验证过的 digest 而不是标签：

```bash
cosign verify \
  --certificate-identity https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  ghcr.io/berriai/litellm@sha256:<digest>
```

对于 Helm chart，请验证 `ghcr.io/berriai/litellm/chart/litellm` 处的 chart（版本标签不带前导 `v`，或用 `@sha256:<digest>` 固定），并另行验证 chart 所引用的容器镜像 digest：

```bash
cosign verify \
  --certificate-identity https://github.com/BerriAI/project-releaser/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  ghcr.io/berriai/litellm/chart/litellm:1.115.1
```

注意 `cosign verify` 只是把 Sigstore 签名与发布工作流身份及 OIDC 签发者做比对；它不会评估 Buildx 溯源谓词（provenance predicates），也不会检查 SBOM，而且仅有 Buildx 的 `mode=max` 并不能构成正式的 SLSA 保证等级。

:::warning[2026 年 11 月 15 日之前发布的版本]
更早的版本使用基于密钥的 cosign 签名，而非无密钥验证。2026 年 10 月 24 日至 11 月 15 日之间发布的版本使用 commit `e82a3c6` 中轮换后的密钥。对轮换前那把更早的密钥（`0112e53`）的签名，只应信任 2026 年 10 月 21 日 11:46 UTC、`v1.107.0` 发布之前上线的镜像。旧密钥指纹、Kubernetes Sigstore Policy Controller 清单与 CI/CD 准入门禁见 [Docker 镜像安全指南](../docker_image_security.md)。
:::

## 已知的被攻陷版本

绝不要安装或部署以下版本：

| 版本 | 渠道 | 被攻陷的制品与说明 | 公告 |
| --- | --- | --- | --- |
| `1.82.7`、`1.82.8` | PyPI | 使用窃取的维护者 PyPI 凭据上传（`1.82.8` 注入了 `litellm_init.pth`；`1.82.7` 修改了 `proxy_server.py`）。 | [2026 年 3 月公告](https://docs.litellm.ai/blog/security-update-march-2026) |
| `1.107.0` | PyPI、Docker | 由授权发布工作流从一个仿冒 fork 构建；Docker index digest 为 `sha256:1bbcb1443bc962e45f5aad53fe3d2c30600e0379715fb6c664cdd3ac126c339e`。暴露窗口（2026-10-21 11:39 至 14:20 UTC）内，滚动标签 `latest`、`main-latest` 与 `main-stable` 也被改指向了恶意制品。 | [10 月 21 日攻击链博文](https://docs.litellm.ai/blog/security-incident-oct-21-2026-attack-chain) |

## 加固计划与实时状态

在 2026 年 3 月与 10 月两次事件之后，LiteLLM 发布了一份共 25 项的安全加固计划，涵盖身份分离、凭据管控、组织级审计告警、发布后外部验证，以及与 Trail of Bits 合作进行的独立应用加固。这些状态会随里程碑完成而变化，此处不做复制，请直接查看 [10 月 21 日之后我们要改什么](https://docs.litellm.ai/blog/security-changes-after-oct-21-2026#commitments-and-dates)中的实时表格（截至 2026 年 12 月 27 日，25 项中已有 16 项标记为完成）。

## 漏洞报告与安全公告

请通过 [LiteLLM 漏洞披露计划](https://security.litellm.ai/vdp/)报告漏洞，由 HackerOne 分级处理（无需注册账号）。供应链攻击（P0）与未认证的代理访问（P1）符合漏洞赏金条件；严重级别划分与覆盖范围见 [SECURITY.md](https://github.com/BerriAI/litellm/blob/main/.github/SECURITY.md)。

如需在严重漏洞修复公开之前尽力提前获知，请订阅 [LiteLLM 安全公告邮件列表](https://security.litellm.ai/mailinglist/)。安全方面的直接咨询请发信至 `security@berri.ai`。

## 延伸阅读

Kubernetes 与 CI/CD 中的签名强制见 [Docker 镜像安全指南](../docker_image_security.md)，流水线隔离设计见 [CI/CD v2 公告](https://docs.litellm.ai/blog/ci-cd-v2-improvements)，实时承诺追踪表见 [10 月 21 日之后我们要改什么](https://docs.litellm.ai/blog/security-changes-after-oct-21-2026)，历史签名密钥见 [镜像签名讨论帖 #48242](https://github.com/BerriAI/litellm/discussions/48242)。
