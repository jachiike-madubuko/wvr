"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FACE } from "@/lib/blocks/library";
import { RIDDLE } from "@/lib/lesson/space-pins";
import {
  isCorrectRiddle,
  nextAttemptState,
  type MosaicBlock,
} from "@/lib/student-path/deck";
import { STATION_LUNA_ART_SCHEMA } from "@/lib/art/schemas/station-luna-art";
import { DrawPad } from "./DrawPad";
import { PaintBucketBlock } from "./PaintBucketBlock";
import { StackMathGame } from "./StackMathGame";

const BRAIN_PAIRS: [string, string][] = [
  ["10", "5 + 5"],
  ["12", "6 + 6"],
  ["16", "8 + 8"],
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function formatClock(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export type BlockSubmitResult = {
  block: MosaicBlock;
  dwellMs: number;
  attempts: number;
  wrongChoices: string[];
};

export function BlockActivityCard({
  block,
  index,
  done,
  studentId,
  token,
  mountGame = true,
  flipBackface = false,
  burstDelayMs = 550,
  onClose,
  onSubmit,
}: {
  block: MosaicBlock;
  index: number;
  done: boolean;
  studentId?: string;
  token?: string;
  mountGame?: boolean;
  flipBackface?: boolean;
  burstDelayMs?: number;
  onClose: () => void;
  onSubmit: (result: BlockSubmitResult) => Promise<boolean>;
}) {
  const flipFace = FACE[block.role];
  const openedAtRef = useRef<number>(Date.now());
  const burstTimerRef = useRef<number | null>(null);

  const [watched, setWatched] = useState(0);
  const [strokes, setStrokes] = useState(0);
  const [fillData, setFillData] = useState<Record<string, string>>({});
  const [filled, setFilled] = useState(false);
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const [attemptState, setAttemptState] = useState<{
    attempts: number;
    wrongChoices: string[];
  }>({ attempts: 0, wrongChoices: [] });
  const [riddleFeedback, setRiddleFeedback] = useState<string | null>(null);
  const [riddleGuess, setRiddleGuess] = useState("");
  const [clueCount, setClueCount] = useState(0);
  const [tens, setTens] = useState(0);
  const [ones, setOnes] = useState(0);
  const [readDepth, setReadDepth] = useState(0);
  const [writeBody, setWriteBody] = useState("");
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [firstTile, setFirstTile] = useState<string | null>(null);
  const [gameBlockDone, setGameBlockDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    openedAtRef.current = Date.now();
    setWatched(0);
    setStrokes(0);
    setFillData({});
    setFilled(false);
    setPickedChoice(null);
    setAttemptState({ attempts: 0, wrongChoices: [] });
    setRiddleFeedback(null);
    setRiddleGuess("");
    setClueCount(0);
    setTens(0);
    setOnes(0);
    setReadDepth(0);
    setWriteBody("");
    setMatchedPairs([]);
    setFirstTile(null);
    setGameBlockDone(false);
    setSaving(false);
    setBurst(false);
  }, [block.id]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const recordAttempt = useCallback((answer: string | null, correct: boolean) => {
    setAttemptState((cur) => nextAttemptState(cur, answer, correct));
  }, []);

  const canComplete = (() => {
    if (block.kind === "video.story") {
      const dur = block.dur ?? 186;
      return dur > 0 ? watched / dur >= 0.9 : true;
    }
    if (block.kind === "image.draw" || block.kind === "image.art") {
      return strokes >= 1;
    }
    if (block.kind === "image.fill") {
      return filled;
    }
    if (block.kind === "text.question") return pickedChoice !== null;
    if (block.kind === "riddle") return riddleGuess.trim().length > 0;
    if (block.kind === "placeholder") return true;
    if (block.kind === "pbl.manipulative") return tens * 10 + ones === 10;
    if (block.kind === "text.read") return readDepth >= 0.9;
    if (block.kind === "text.write") return wordCount(writeBody) >= 15;
    if (block.kind === "game.brain") return matchedPairs.length >= 3;
    if (block.kind === "game.math") return gameBlockDone || attemptState.attempts >= 1;
    return true;
  })();

  const handleComplete = async () => {
    if (!canComplete || saving) return;
    if (block.kind === "placeholder") {
      onClose();
      return;
    }

    let submitAttempts = attemptState.attempts;
    let submitWrong = attemptState.wrongChoices;
    if (block.kind === "riddle") {
      const guess = riddleGuess.trim();
      const next = nextAttemptState(
        attemptState,
        guess,
        isCorrectRiddle(guess, RIDDLE.answer),
      );
      submitAttempts = next.attempts;
      submitWrong = next.wrongChoices;
      setAttemptState(next);
    }

    setSaving(true);
    const dwellMs = Math.max(1000, Date.now() - openedAtRef.current);
    const finalAttempts = Math.max(1, submitAttempts);

    try {
      const ok = await onSubmit({
        block,
        dwellMs,
        attempts: finalAttempts,
        wrongChoices: submitWrong,
      });
      if (ok && burstDelayMs > 0) {
        setBurst(true);
        if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
        burstTimerRef.current = window.setTimeout(() => {
          onClose();
        }, burstDelayMs);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        ...(flipBackface
          ? {
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }
          : {}),
        borderRadius: "var(--radius-pin)",
        background: flipFace.bg,
        color: flipFace.ink,
      }}
      className={
        flipBackface
          ? "absolute inset-0 flex flex-col gap-3 overflow-auto p-5 shadow-2xl"
          : "relative flex h-full w-full flex-col gap-3 overflow-auto p-5 shadow-2xl"
      }
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em]">
          <span>{flipFace.kicker}</span>
          {block.standardCode && (
            <span
              data-testid="block-standard-code"
              className="rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wider"
            >
              {block.standardCode}
            </span>
          )}
        </span>
        <span className="flex items-center gap-2.5">
          <span
            style={{
              background: flipFace.ink,
              color: flipFace.bg,
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black"
          >
            {done ? "✓" : index + 1}
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-black/15 text-xs font-bold"
          >
            ✕
          </button>
        </span>
      </div>

      <div>
        <h2
          className="text-2xl font-semibold leading-tight"
          style={{ fontFamily: "var(--font-serif-display)" }}
        >
          {block.title}
        </h2>
        <p className="mt-1 text-sm opacity-90">{block.instr}</p>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-auto rounded-2xl bg-black/10 p-3.5">
        {block.kind === "video.story" && (
          <>
            <div className="relative h-48 overflow-hidden rounded-xl bg-[#1a1410]">
              {block.videoSrc && (
                <iframe
                  data-testid="hook-video-frame"
                  src={block.videoSrc}
                  title={block.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )}
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span>{formatClock(watched)}</span>
              <div
                role="slider"
                tabIndex={0}
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={block.dur ?? 186}
                aria-valuenow={Math.round(watched)}
                onClick={(e) => {
                  const dur = block.dur ?? 186;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = rect.width
                    ? (e.clientX - rect.left) / rect.width
                    : 1;
                  setWatched(Math.min(dur, Math.max(0, ratio * dur)));
                }}
                className="h-2.5 flex-1 cursor-pointer rounded-full bg-black/20"
              >
                <div
                  style={{
                    width: `${Math.min(100, Math.round((watched / (block.dur ?? 186)) * 100))}%`,
                    background: flipFace.ink,
                  }}
                  className="h-full rounded-full transition-all"
                />
              </div>
              <span>{formatClock(block.dur ?? 186)}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>
                Watched {Math.round((watched / (block.dur ?? 186)) * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setWatched((v) => Math.max(0, v - 15))}
                className="rounded-full bg-black/15 px-3 py-1 font-bold"
              >
                ↺ 15s
              </button>
            </div>
          </>
        )}

        {(block.kind === "image.draw" || block.kind === "image.art") && (
          <DrawPad prompt={block.instr} onStrokeChange={setStrokes} />
        )}

        {block.kind === "image.fill" && (
          <PaintBucketBlock
            schema={STATION_LUNA_ART_SCHEMA}
            initialFills={fillData}
            onFillsChange={(fills, isDone) => {
              setFillData(fills);
              setFilled(isDone);
            }}
          />
        )}

        {block.kind === "text.question" && block.choices && (
          <div className="flex flex-col gap-2">
            {block.choices.map((c, idx) => {
              const selected = pickedChoice === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  data-choice-id={c.id}
                  onClick={() => {
                    setPickedChoice(c.id);
                    recordAttempt(c.text, c.ok !== false);
                  }}
                  style={{
                    background: selected
                      ? "rgba(255,255,255,0.88)"
                      : "rgba(255,255,255,0.52)",
                  }}
                  className="flex items-center gap-3 rounded-full px-4 py-3 text-left text-sm font-semibold transition-colors"
                >
                  <span
                    style={{
                      background: selected
                        ? "rgba(0,0,0,0.85)"
                        : "rgba(0,0,0,0.16)",
                      color: selected ? "#fff" : "inherit",
                    }}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black"
                  >
                    {"ABCD"[idx]}
                  </span>
                  <span>{c.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {block.kind === "placeholder" && (
          <p className="m-0 text-sm font-medium">{block.instr}</p>
        )}

        {block.kind === "riddle" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                Think &amp; Guess
              </span>
              {clueCount < RIDDLE.clues.length && (
                <button
                  type="button"
                  onClick={() => setClueCount((c) => c + 1)}
                  className="rounded-full bg-black/15 px-3 py-1 text-xs font-bold"
                >
                  Need a clue?
                </button>
              )}
            </div>
            {RIDDLE.clues.slice(0, clueCount).map((clue) => (
              <p
                key={clue}
                className="m-0 rounded-xl bg-white/55 px-3 py-2 text-xs font-semibold"
              >
                Clue: {clue}
              </p>
            ))}
            <input
              type="text"
              aria-label="Your guess"
              data-testid="riddle-input"
              placeholder="Type your answer..."
              value={riddleGuess}
              onChange={(e) => {
                setRiddleGuess(e.target.value);
                setRiddleFeedback(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && riddleGuess.trim()) {
                  const guess = riddleGuess.trim();
                  const ok = isCorrectRiddle(guess, RIDDLE.answer);
                  recordAttempt(guess, ok);
                  setRiddleFeedback(
                    ok
                      ? "Nice! Tap Lock in my guess to finish."
                      : "Not quite — try another guess or grab a clue.",
                  );
                }
              }}
              className="w-full rounded-xl border-0 bg-white/75 px-3.5 py-2.5 text-sm font-semibold text-[#04243b] placeholder:text-[#04243b]/50"
            />
            {riddleFeedback && (
              <p className="m-0 text-xs font-semibold opacity-85">
                {riddleFeedback}
              </p>
            )}
          </div>
        )}

        {block.kind === "pbl.manipulative" && (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold">{tens * 10 + ones}</span>
              <span className="text-[11px] font-black uppercase tracking-wider opacity-70">
                Target: 10
              </span>
            </div>
            <div className="flex min-h-[72px] flex-wrap items-end gap-1.5 rounded-xl bg-white/50 p-3">
              {Array.from({ length: tens }, (_, i) => (
                <button
                  key={`ten-${i}`}
                  type="button"
                  aria-label="Remove a ten"
                  onClick={() => setTens((t) => Math.max(0, t - 1))}
                  className="h-14 w-4 rounded bg-[#3d6cff]"
                />
              ))}
              {Array.from({ length: ones }, (_, i) => (
                <button
                  key={`one-${i}`}
                  type="button"
                  aria-label="Remove a one"
                  onClick={() => setOnes((o) => Math.max(0, o - 1))}
                  className="h-4 w-4 rounded bg-[#f5b400]"
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const nextTens = Math.min(5, tens + 1);
                  const nextTotal = nextTens * 10 + ones;
                  setTens(nextTens);
                  if (nextTotal >= 10) {
                    recordAttempt(String(nextTotal), nextTotal === 10);
                  }
                }}
                style={{
                  background: flipFace.ink,
                  color: flipFace.bg,
                }}
                className="flex-1 rounded-full py-2 text-xs font-bold"
              >
                + Ten rod
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextOnes = Math.min(20, ones + 1);
                  const nextTotal = tens * 10 + nextOnes;
                  setOnes(nextOnes);
                  if (nextTotal >= 10) {
                    recordAttempt(String(nextTotal), nextTotal === 10);
                  }
                }}
                className="flex-1 rounded-full bg-black/15 py-2 text-xs font-bold"
              >
                + One
              </button>
            </div>
          </div>
        )}

        {block.kind === "text.read" && block.passage && (
          <>
            <div
              ref={(el) => {
                if (!el || readDepth > 0) return;
                if (el.scrollHeight - el.clientHeight <= 0) {
                  setReadDepth(1);
                }
              }}
              onScroll={(e) => {
                const el = e.currentTarget;
                const span = el.scrollHeight - el.clientHeight;
                setReadDepth(span <= 0 ? 1 : el.scrollTop / span);
              }}
              style={{ fontFamily: "var(--font-serif-display)" }}
              className="max-h-44 overflow-auto rounded-xl bg-white/60 p-3 text-sm"
            >
              {block.passage.map((p) => (
                <p key={p} className="mb-2.5 last:mb-0">
                  {p}
                </p>
              ))}
            </div>
            <span className="text-xs font-bold">
              {Math.round(readDepth * 100)}% read
            </span>
          </>
        )}

        {block.kind === "text.write" && (
          <>
            <textarea
              aria-label="Answer"
              rows={4}
              value={writeBody}
              onChange={(e) => setWriteBody(e.target.value)}
              placeholder="Explain in your own words..."
              style={{ fontFamily: "var(--font-serif-display)" }}
              className="w-full rounded-xl border-0 bg-white/70 p-3 text-sm"
            />
            <span className="text-xs font-bold">
              {wordCount(writeBody)} words · 15 to finish
            </span>
          </>
        )}

        {block.kind === "game.brain" && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold">
              {matchedPairs.length} of 3 pairs
            </span>
            <div className="grid grid-cols-3 gap-2">
              {BRAIN_PAIRS.flatMap((pair, pIdx) =>
                pair.map((label, sIdx) => {
                  const key = `${pIdx}-${sIdx}`;
                  const solved = matchedPairs.includes(pIdx);
                  const picked = firstTile === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        if (firstTile === null) {
                          setFirstTile(key);
                          return;
                        }
                        if (firstTile === key) {
                          setFirstTile(null);
                          return;
                        }
                        const prevPair = Number(firstTile.split("-")[0]);
                        if (prevPair === pIdx) {
                          setMatchedPairs((m) => [...m, pIdx]);
                          recordAttempt(null, true);
                        } else {
                          recordAttempt(null, false);
                        }
                        setFirstTile(null);
                      }}
                      className={`rounded-xl py-2.5 text-xs font-bold ${
                        solved
                          ? "bg-black/20 opacity-50"
                          : picked
                            ? "bg-white"
                            : "bg-white/65"
                      }`}
                    >
                      {label}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        )}
        {block.kind === "game.math" && (
          <div className="flex flex-col gap-2">
            {mountGame ? (
              <StackMathGame
                slug={block.gameSlug ?? "station-luna-math"}
                studentId={studentId ?? "demo-student"}
                token={token}
                title={block.title}
                onProgressEvent={(ev) => {
                  if (ev.type === "answer") {
                    recordAttempt(ev.misconceptionId ?? null, Boolean(ev.correct));
                  } else if (ev.type === "block-done") {
                    setGameBlockDone(true);
                  }
                }}
              />
            ) : (
              <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-[#070b1f] text-xs font-bold text-slate-200">
                Opening {block.title}...
              </div>
            )}
            {!canComplete && (
              <p className="m-0 text-center text-[11px] font-semibold opacity-75">
                Play a round to unlock Finish &amp; save
              </p>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        data-testid="block-complete-btn"
        disabled={!canComplete || saving}
        onClick={() => void handleComplete()}
        style={{
          background: flipFace.ink,
          color: flipFace.bg,
          opacity: canComplete && !saving ? 1 : 0.45,
        }}
        className="w-full rounded-full py-3.5 text-xs font-black uppercase tracking-wider disabled:cursor-not-allowed"
      >
        {saving ? "Saving..." : block.cta}
      </button>

      {burst && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 text-2xl"
        >
          <span
            style={{
              animation: "student-burst var(--dur-burst) var(--ease-pin) both",
            }}
          >
            ✦
          </span>
          <span
            style={{
              animation:
                "student-burst var(--dur-burst) var(--ease-pin) 80ms both",
            }}
          >
            ★
          </span>
          <span
            style={{
              animation:
                "student-burst var(--dur-burst) var(--ease-pin) 160ms both",
            }}
          >
            ✧
          </span>
          <span
            style={{
              animation:
                "student-burst var(--dur-burst) var(--ease-pin) 240ms both",
            }}
          >
            ●
          </span>
        </span>
      )}
    </div>
  );
}
