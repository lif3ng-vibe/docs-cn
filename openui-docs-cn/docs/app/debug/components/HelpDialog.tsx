"use client";

import { Button } from "@openuidev/react-ui";
import styles from "@paste/paste.module.css";
import { HelpCircle, X } from "lucide-react";
import { useEffect, useState } from "react";

export function HelpDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <Button
        variant="secondary"
        size="small"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="如何使用 Debug"
        title="如何使用 Debug"
      >
        <HelpCircle size={16} />
      </Button>
      {open && (
        <div className={styles.helpOverlay} onClick={() => setOpen(false)}>
          <div
            className={styles.helpDialog}
            role="dialog"
            aria-modal="true"
            aria-label="如何使用 Debug"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.helpHeader}>
              <h2>如何使用 Debug</h2>
              <Button
                variant="tertiary"
                size="small"
                iconLeft={<X size={14} />}
                onClick={() => setOpen(false)}
                aria-label="关闭"
              />
            </div>

            <div className={styles.helpBody}>
              <p>
                Debug 是 <strong>OpenUI Lang</strong> 的演练场。左侧放代码，右侧的各面板会展示
                解析器（parser）与渲染器（renderer）把它处理成了什么。
              </p>

              <h3>快速开始</h3>
              <ol>
                <li>
                  从 <strong>Examples</strong> 里挑一个示例，或粘贴你自己的 Lang 代码
                </li>
                <li>
                  校验随你的输入实时运行，针对所选的 <strong>lang-core</strong>{" "}
                  版本。每个已发布的 npm 版本都可用，并按需加载。
                </li>
                <li>
                  切换组件<strong>Library</strong>（openui、openui chat），针对不同的组件集进行
                  校验和渲染。
                </li>
              </ol>

              <h3>面板</h3>
              <ul>
                <li>
                  <strong>Render</strong>：实时输出。可交互：表单会保持状态，{" "}
                  <code>Query()</code> 调用会以模拟数据返回（任何工具名都返回示例数据；调用会记录
                  在画布下方）。始终使用内置的渲染器渲染；所选 lang-core 版本则驱动其他面板。
                </li>
                <li>
                  <strong>Validation</strong>：按错误码分组的错误，附带修复提示，还有未解析的引用
                  与孤立语句。
                </li>
                <li>
                  <strong>Tree</strong>：解析出的元素树、状态声明、查询与变更。
                </li>
                <li>
                  <strong>JSON</strong>：原始的 ParseResult。
                </li>
                <li>
                  <strong>Stream</strong>：流式解析的逐块追踪，最后附带一项流式与一次性整段解析的
                  收敛一致性检查。
                </li>
              </ul>

              <h3>流式模式</h3>
              <p>
                <strong>Stream</strong> 会重放你的代码，就像 LLM 正在逐字吐出它一样。{" "}
                <em>LLM-like</em> 分块会加入真实的抖动与停顿（可通过{" "}
                <strong>Seed</strong> 复现）。看着渲染窗口实时搭建起来，暂停并用{" "}
                <strong>Step</strong> 逐块推进，看看根元素是否出现过，或在中途丢失。
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
