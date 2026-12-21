"use client";

import dynamic from "next/dynamic";
import styles from "./paste.module.css";

// Client-only: the playground drives CodeMirror, CDN version loading and
// playback in the browser, and @openuidev/thesys does not survive SSR.
const Playground = dynamic(() => import("./components/Playground").then((m) => m.Playground), {
  ssr: false,
  loading: () => <div className={styles.loading}>正在加载 Playground……</div>,
});

export default function DebugPage() {
  return (
    <>
      <h1 className="sr-only">OpenUI Lang 调试演练场</h1>
      <Playground />
    </>
  );
}
