"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Dices, Users, Copy, Trash2 } from "lucide-react";

const KEY = "wp-lucky-wheel-v1";

const COLORS = [
  "#755a35",
  "#354758",
  "#385448",
  "#604449",
  "#4b405e",
  "#6b613c",
  "#34525c",
  "#554436",
];

const MAX_NAMES = 100;

function parseNames(text: string) {
  const seen = new Set<string>();

  return text
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter((name) => {
      const key = name.toLowerCase();

      if (!key || seen.has(key)) return false;

      seen.add(key);
      return true;
    });
}

function randomIndex(count: number) {
  const values = new Uint32Array(1);
  const limit = Math.floor(2 ** 32 / count) * count;

  do {
    crypto.getRandomValues(values);
  } while (values[0] >= limit);

  return values[0] % count;
}

export default function LuckyWheel({
  registeredPlayers = [],
}: {
  registeredPlayers?: string[];
}) {
  const [text, setText] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [removeWinner, setRemoveWinner] = useState(false);

  const [ready, setReady] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(5000);
  const [notice, setNotice] = useState("");

  const timer = useRef<number | null>(null);

  const names = useMemo(() => parseNames(text), [text]);
  const count = names.length;

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");

      if (saved) {
        if (typeof saved.text === "string") {
          setText(saved.text);
        }

        if (Array.isArray(saved.history)) {
          setHistory(
            saved.history
              .filter((name: unknown) => typeof name === "string")
              .slice(0, 100),
          );
        }

        setRemoveWinner(saved.removeWinner === true);
      }
    } catch {
      setNotice("无法读取暂存名单");
    }

    setReady(true);

    return () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      sessionStorage.setItem(
        KEY,
        JSON.stringify({ text, history, removeWinner }),
      );
    } catch {
      setNotice("浏览器无法暂存，名单仅保留在当前页面");
    }
  }, [ready, text, history, removeWinner]);

  function updateText(value: string) {
    setText(value);
    setRotation(0);
    setNotice("");
  }

  function spin() {
    if (
      !ready ||
      spinning ||
      timer.current !== null ||
      count < 2 ||
      count > MAX_NAMES
    ) {
      return;
    }

    const index = randomIndex(count);
    const winner = names[index];

    const angle = (index + 0.5) * (360 / count);

    const delta = (360 - angle - (rotation % 360) + 720) % 360;

    const ms = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 100
      : 5000;

    setNotice("");
    setDuration(ms);
    setSpinning(true);
    setRotation(rotation + 360 * 5 + delta);

    timer.current = window.setTimeout(() => {
      timer.current = null;

      setHistory((old) => [winner, ...old].slice(0, 100));

      if (removeWinner) {
        setText(names.filter((_, i) => i !== index).join("\n"));

        setRotation(0);
      }

      setSpinning(false);
    }, ms);
  }

  function clearAll() {
    if (spinning || !window.confirm("确定清空名单和抽取记录？")) {
      return;
    }

    updateText("");
    setHistory([]);
  }

  async function copyResults() {
    try {
      await navigator.clipboard.writeText(
        history
          .map((name, i) => `${history.length - i}. ${name}`)
          .reverse()
          .join("\n"),
      );

      setNotice("抽取记录已复制");
    } catch {
      setNotice("复制失败，请手动复制抽取记录");
    }
  }

  const background =
    count > 1
      ? `conic-gradient(${names
          .map(
            (_, i) =>
              `${COLORS[i % COLORS.length]} ${
                (i * 360) / count
              }deg ${((i + 1) * 360) / count}deg`,
          )
          .join(",")})`
      : count === 1
        ? COLORS[0]
        : "#262d34";

  return (
    <section className="lucky-wheel">
      <header className="hero">
        <div>
          <h1>随机轮盘</h1>
        </div>
      </header>

      <div className="wheel-layout">
        {/* 轮盘 */}
        <div className="wheel-panel wheel-draw">
          <div className="wheel-stage">
            <div className="wheel-pointer" aria-hidden="true" />

            <div
              className="wheel-disc"
              aria-hidden="true"
              style={{
                background,
                transform: `rotate(${rotation}deg)`,
                transitionDuration: spinning ? `${duration}ms` : "0ms",
              }}
            >
              {count <= 40 &&
                names.map((name, i) => {
                  const angle = ((i + 0.5) * 360) / count - 90;

                  return (
                    <div
                      className="wheel-label"
                      key={name}
                      style={{
                        transform: `translateY(-50%) rotate(${angle}deg)`,
                      }}
                    >
                      <span
                        style={{
                          transform:
                            Math.cos((angle * Math.PI) / 180) < 0
                              ? "rotate(180deg)"
                              : "none",

                          fontSize: count > 24 ? 10 : count > 12 ? 12 : 14,
                        }}
                      >
                        {name}
                      </span>
                    </div>
                  );
                })}
            </div>

            <div className="wheel-hub">WP</div>
          </div>

          <button
            type="button"
            className="button gold wheel-spin"
            disabled={!ready || spinning || count < 2 || count > MAX_NAMES}
            onClick={spin}
          >
            <Dices size={19} />
            {spinning ? "抽取中..." : "开始转动"}
          </button>

          <div className="wheel-result" role="status">
            {spinning ? (
              "正在抽取..."
            ) : history.length ? (
              <>
                <small>本次抽中</small>
                <strong>{history[0]}</strong>
              </>
            ) : (
              "等待抽取"
            )}
          </div>
        </div>

        {/* 参与名单 */}
        <div className="wheel-panel wheel-entries">
          <div className="wheel-heading">
            <h2>参与名单</h2>
            <span>{count} 人</span>
          </div>

          <textarea
            value={text}
            disabled={!ready || spinning}
            maxLength={10000}
            aria-label="参与名单"
            placeholder={"每行一个玩家名字\n例如：\nPlayer01\nPlayer02"}
            onChange={(e) => updateText(e.target.value)}
          />

          {count > MAX_NAMES && (
            <p role="alert">最多支持 100 名参与者，请减少名单。</p>
          )}

          <div className="wheel-entry-actions">
            <button
              type="button"
              className="button"
              disabled={!ready || spinning || !registeredPlayers.length}
              onClick={() =>
                updateText(
                  parseNames([text, ...registeredPlayers].join("\n")).join(
                    "\n",
                  ),
                )
              }
            >
              <Users size={17} />
              导入报名名单
            </button>

            <button
              type="button"
              className="button wheel-clear"
              onClick={clearAll}
              disabled={!ready || spinning || (!text && !history.length)}
            >
              <Trash2 size={16} />
              清空全部
            </button>
          </div>

          <div className="wheel-entry-options">
            <label className="wheel-option">
              <input
                type="checkbox"
                checked={removeWinner}
                disabled={!ready || spinning}
                onChange={(e) => setRemoveWinner(e.target.checked)}
              />
              抽中后移除玩家
            </label>

            <small className="wheel-muted">自动去重 · 当前标签页暂存</small>
          </div>
        </div>
      </div>

      {/* 抽取记录 */}
      <div className="wheel-panel wheel-history">
        <div className="wheel-heading">
          <h2>抽取记录</h2>

          <button
            type="button"
            className="button"
            disabled={!history.length || spinning}
            onClick={copyResults}
          >
            <Copy size={15} />
            复制记录
          </button>
        </div>

        {history.length ? (
          <ol>
            {history.map((name, i) => (
              <li key={`${i}-${name}`}>
                {history.length - i}. {name}
              </li>
            ))}
          </ol>
        ) : (
          <p className="wheel-muted">暂无记录</p>
        )}

        {notice && (
          <p className="wheel-muted" role="status">
            {notice}
          </p>
        )}
      </div>
    </section>
  );
}
