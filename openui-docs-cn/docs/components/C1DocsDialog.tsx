"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import "./C1DocsDialog.css";

const SOURCE_PARAM = "from";
const SOURCE_VALUE = "c1";
const SEEN_KEY = "openui:c1-docs-dialog-seen";
const LEGACY_DOCS_URL = "https://docs.thesys.dev/legacy";

function subscribe() {
  return () => {};
}

function shouldPrompt() {
  if (new URLSearchParams(window.location.search).get(SOURCE_PARAM) !== SOURCE_VALUE) return false;

  try {
    return window.localStorage.getItem(SEEN_KEY) !== "true";
  } catch {
    // Storage can be unavailable in private or restricted browser contexts.
    return true;
  }
}

/**
 * Shown once to visitors redirected here from docs.thesys.dev, which keeps the C1 docs
 * at /legacy. The redirect tags those visits with `?from=c1`.
 */
export function C1DocsDialog() {
  const prompt = useSyncExternalStore(subscribe, shouldPrompt, () => false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!prompt) return;

    try {
      window.localStorage.setItem(SEEN_KEY, "true");
    } catch {
      // Showing it this once is enough when persistence is unavailable.
    }
  }, [prompt]);

  return (
    <Dialog.Root
      open={prompt && !dismissed}
      onOpenChange={(open) => {
        if (!open) setDismissed(true);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="c1-docs-dialog-overlay" />
        <Dialog.Content className="c1-docs-dialog">
          <Dialog.Close asChild>
            <button className="c1-docs-dialog-close" aria-label="关闭对话框">
              <X size={16} />
            </button>
          </Dialog.Close>

          <Dialog.Title asChild>
            <h2>在找 Thesys 的 C1 文档？</h2>
          </Dialog.Title>
          <Dialog.Description asChild>
            <p>
              OpenUI Cloud 是 C1 by Thesys 的继任者。C1 仍在维护中，其文档已归档至我们的
              <a href={LEGACY_DOCS_URL}>历史存档</a>。
            </p>
          </Dialog.Description>

          <div className="c1-docs-dialog-actions">
            <a className="c1-docs-dialog-secondary" href={LEGACY_DOCS_URL}>
              查看 C1 历史文档
            </a>
            <Dialog.Close asChild>
              <button className="c1-docs-dialog-primary">继续前往 OpenUI Cloud 文档</button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
