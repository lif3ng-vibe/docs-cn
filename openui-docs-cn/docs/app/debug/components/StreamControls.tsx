"use client";

import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@openuidev/react-ui";
import { CHUNK_STRATEGIES, type ChunkStrategy } from "@paste/lib/streaming/chunker";
import type { PlaybackControls } from "@paste/lib/streaming/usePlayback";
import styles from "@paste/paste.module.css";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";

const SPEEDS = ["0.25", "0.5", "1", "2", "4", "8"];
const ICON = { size: 14 };

/**
 * Split so the toolbar can compose them differently per breakpoint: buttons
 * stay inline on mobile while the settings fields move into the drawer.
 * strategy/seed state lives in Toolbar for the same reason.
 */
export interface StreamSettings {
  strategy: ChunkStrategy;
  onStrategyChange: (s: ChunkStrategy) => void;
  seed: number;
  onSeedChange: (n: number) => void;
}

export function PlaybackButtons({
  playback,
  settings,
  disabled,
}: {
  playback: PlaybackControls;
  settings: StreamSettings;
  disabled?: boolean;
}) {
  const { state, start, pause, resume, step, reset } = playback;
  return (
    <>
      <div className={styles.btnGroup} role="group" aria-label="播放控制">
        {state.status === "playing" ? (
          <Button
            variant="primary"
            size="small"
            onClick={pause}
            disabled={disabled}
            aria-label="暂停"
            title="暂停"
          >
            <Pause {...ICON} />
          </Button>
        ) : state.status === "paused" ? (
          <Button
            variant="primary"
            size="small"
            onClick={resume}
            disabled={disabled}
            aria-label="继续"
            title="继续"
          >
            <Play {...ICON} />
          </Button>
        ) : (
          <Button
            variant="primary"
            size="small"
            onClick={() => start({ strategy: settings.strategy, seed: settings.seed })}
            disabled={disabled}
            aria-label="流式播放"
            title="流式播放（重放为模拟的 LLM 输出）"
          >
            <Play {...ICON} />
          </Button>
        )}
        <Button
          variant="secondary"
          size="small"
          onClick={step}
          disabled={disabled || state.status !== "paused"}
          aria-label="单步推进一块"
          title="单步推进一块"
        >
          <StepForward {...ICON} />
        </Button>
        <Button
          variant="secondary"
          size="small"
          onClick={reset}
          disabled={disabled || state.status === "idle"}
          aria-label="重置播放"
          title="重置播放"
        >
          <RotateCcw {...ICON} />
        </Button>
      </div>
      {state.totalChunks > 0 && (
        <span className={styles.streamProgress}>
          {state.chunkIndex}/{state.totalChunks}
          {state.emulated && " · 模拟"}
        </span>
      )}
    </>
  );
}

export function StreamSettingsFields({
  playback,
  bigInput,
  settings,
  disabled,
}: {
  playback: PlaybackControls;
  bigInput: boolean;
  settings: StreamSettings;
  disabled?: boolean;
}) {
  const { state, setSpeed, speed } = playback;
  const active = disabled || state.status === "playing" || state.status === "paused";
  const { strategy, onStrategyChange, seed, onSeedChange } = settings;

  return (
    <>
      <div className={styles.toolbarField}>
        <Label className={styles.toolbarLabel}>分块</Label>
        <Select
          value={strategy}
          onValueChange={(v) => onStrategyChange(v as ChunkStrategy)}
          disabled={active}
          size="sm"
        >
          <SelectTrigger size="sm" aria-label="分块策略">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CHUNK_STRATEGIES.map((s) => (
              <SelectItem key={s.id} value={s.id} disabled={s.id === "char" && bigInput}>
                {s.label}
                {s.id === "char" && bigInput ? " （输入过大）" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={styles.toolbarField}>
        <Label className={styles.toolbarLabel}>速度</Label>
        <Select
          value={String(speed)}
          onValueChange={(v) => setSpeed(Number(v))}
          disabled={disabled}
          size="sm"
        >
          <SelectTrigger size="sm" aria-label="播放速度">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SPEEDS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}×
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={styles.toolbarField}>
        <Label className={styles.toolbarLabel}>Seed</Label>
        <Input
          type="number"
          size="small"
          className={styles.seedInput}
          value={seed}
          onChange={(e) => onSeedChange(Number(e.target.value) || 0)}
          disabled={active || strategy !== "llm"}
        />
      </div>
    </>
  );
}
