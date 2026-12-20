# Windows 截断崩溃循环恢复

如果 Antigravity 或基于 Jetski/Cortex 的集成在 Windows 上陷入重启循环，并出现如下报错，请使用本指南：

> `TrajectoryChatConverter: could not convert a single message before hitting truncation`

这通常意味着上一次运行存储了损坏的轨迹（trajectory），或试图把过多技能指令加载进同一条消息。

## 何时使用本指南

- Antigravity 在 Windows 上启动后立即崩溃
- 应用不断恢复同一个损坏的会话
- 新安装的技能或技能包导致了故障
- 你已移除引发问题的技能，但应用重新打开时仍出现同样的报错

## 安全第一

删除任何内容之前，如以下文件夹存在，请先备份：

- `%USERPROFILE%\.gemini\antigravity-browser-profile\Default`
- `%AppData%\antigravity`
- `%USERPROFILE%\.gemini\antigravity`

如果你把技能安装到了其他位置，也请备份该自定义目录。

## 手动恢复步骤

1. 完全关闭 Antigravity。
2. 从 Antigravity 的技能安装目录中移除引发问题的技能或技能包。
   默认路径：

   ```text
   %USERPROFILE%\.gemini\antigravity\plugins\skills
   ```

3. 如以下已存储的浏览器数据库文件夹存在，请删除：

   ```text
   %USERPROFILE%\.gemini\antigravity-browser-profile\Default\Local Storage
   %USERPROFILE%\.gemini\antigravity-browser-profile\Default\Session Storage
   %USERPROFILE%\.gemini\antigravity-browser-profile\Default\IndexedDB
   ```

4. 如以下 Antigravity 应用存储文件夹存在，请删除：

   ```text
   %AppData%\antigravity\Local Storage
   %AppData%\antigravity\Session Storage
   ```

5. 清空 Windows 临时目录：

   ```text
   %TEMP%
   ```

6. 重启 Antigravity。
7. 只重新安装你真正需要的技能，或将你的集成改为带显式上限的懒加载。

## 推荐的预防措施

- 不要把所有 `SKILL.md` 拼接进同一个系统提示。
- 使用稳定的清单契约：
  - 以 `skills_index.json` 作为规范的发现来源；
  - `data/skills_index.json` 仅作为兼容性镜像。
- 仅在某项技能被真正请求时才加载其 `SKILL.md` 文件。
- 为每轮加载的技能数量设置显式上限。
- 在参考实现 Jetski/Gemini 加载器中优先使用 `overflowBehavior: "error"`，让宿主明确报错，而不是静默地撑爆上下文窗口。
- schema 与契约细节见 [`discovery-manifest.md`](discovery-manifest.md)。

另见：

- [`docs/integrations/jetski-cortex.md`](../integrations/jetski-cortex.md)
- [`docs/integrations/jetski-gemini-loader/README.md`](../integrations/jetski-gemini-loader/README.md)

## 可选的 Windows 批处理辅助脚本

以下脚本改编自 [@DiggaX](https://github.com/DiggaX) 在 [issue #274](https://github.com/sickn33/agentic-awesome-skills/issues/274) 中分享的社区恢复流程。运行前请先审阅。

```bat
@echo off
setlocal enabledelayedexpansion
title Anti-Gravity_Recovery_Tool_Universal

set "TIMESTAMP=%date:~6,4%-%date:~3,2%-%date:~0,2%_%time:~0,2%-%time:~3,2%"
set "TIMESTAMP=%TIMESTAMP: =0%"
set "BACKUP_DIR=%USERPROFILE%\Desktop\AG_Emergency_Backup_%TIMESTAMP%"

set "PATH_BROWSER=%USERPROFILE%\.gemini\antigravity-browser-profile\Default"
set "PATH_APPCONFIG=%AppData%\antigravity"
set "PATH_MAIN=%USERPROFILE%\.gemini\antigravity"

echo ============================================================
echo      ANTI-GRAVITY RECOVERY ^& REPAIR TOOL (UNIVERSAL)
echo ============================================================
echo.
echo This tool targets the truncation crash loop on Windows.
echo [INFO] Backup location: %BACKUP_DIR%
echo.

if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

if exist "%PATH_BROWSER%" xcopy "%PATH_BROWSER%" "%BACKUP_DIR%\Browser_Profile" /E /I /Y /Q
if exist "%PATH_APPCONFIG%" xcopy "%PATH_APPCONFIG%" "%BACKUP_DIR%\App_Config" /E /I /Y /Q
if exist "%PATH_MAIN%" xcopy "%PATH_MAIN%" "%BACKUP_DIR%\Main_Skills" /E /I /Y /Q

(
echo === ANTI-GRAVITY RESTORATION GUIDE ===
echo.
echo Restore Browser_Profile to: %PATH_BROWSER%
echo Restore App_Config to: %PATH_APPCONFIG%
echo Restore Main_Skills to: %PATH_MAIN%
echo.
echo Close Antigravity before restoring.
) > "%BACKUP_DIR%\RECOVERY_INSTRUCTIONS.txt"

set /p "repair=Start the repair now? [Y/N]: "

if /i "%repair%"=="Y" (
    if exist "%PATH_BROWSER%\Local Storage" rd /s /q "%PATH_BROWSER%\Local Storage"
    if exist "%PATH_BROWSER%\Session Storage" rd /s /q "%PATH_BROWSER%\Session Storage"
    if exist "%PATH_BROWSER%\IndexedDB" rd /s /q "%PATH_BROWSER%\IndexedDB"
    if exist "%PATH_APPCONFIG%\Local Storage" rd /s /q "%PATH_APPCONFIG%\Local Storage"
    if exist "%PATH_APPCONFIG%\Session Storage" rd /s /q "%PATH_APPCONFIG%\Session Storage"
    del /q /s %temp%\* >nul 2>&1
    for /d %%x in (%temp%\*) do @rd /s /q "%%x" >nul 2>&1
    echo [SUCCESS] Recovery cleanup completed.
) else (
    echo Recovery skipped. No files were deleted.
)

echo.
echo Next step: remove the broken skill from %PATH_MAIN%\plugins\skills
pause
```
