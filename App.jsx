import { useState, useEffect, useCallback, useRef } from "react";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #090909;
    color: #d8d8d8;
    font-family: 'IBM Plex Mono', monospace;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  .root {
    max-width: 900px;
    margin: 0 auto;
    padding: 48px 28px 80px;
  }

  .modes {
    display: inline-flex;
    border: 1px solid #1e1e1e;
    margin-bottom: 36px;
    overflow: hidden;
  }
  .mode-btn {
    padding: 9px 26px;
    background: transparent;
    color: #3a3a3a;
    border: none;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    transition: color 0.18s ease, background 0.18s ease;
  }
  .mode-btn + .mode-btn { border-left: 1px solid #1e1e1e; }
  .mode-btn:hover:not(.active) { color: #777; }
  .mode-btn.active { background: #fff; color: #090909; }

  .dz {
    border: 1px dashed #1e1e1e;
    padding: 64px 40px;
    text-align: center;
    cursor: pointer;
    transition: border-color 0.2s ease, background 0.2s ease, padding 0.3s ease;
    margin-bottom: 32px;
    position: relative;
    user-select: none;
  }
  .dz.compact { padding: 22px 40px; }
  .dz:hover { border-color: #3a3a3a; background: rgba(255,255,255,0.01); }
  .dz.over { border-color: #e0e0e0; border-style: solid; background: rgba(255,255,255,0.025); }
  .dz-corner {
    position: absolute;
    width: 10px; height: 10px;
    border-color: #2a2a2a;
    border-style: solid;
    transition: border-color 0.2s;
  }
  .dz:hover .dz-corner, .dz.over .dz-corner { border-color: #888; }
  .dz-corner.tl { top: -1px; left: -1px; border-width: 1px 0 0 1px; }
  .dz-corner.tr { top: -1px; right: -1px; border-width: 1px 1px 0 0; }
  .dz-corner.bl { bottom: -1px; left: -1px; border-width: 0 0 1px 1px; }
  .dz-corner.br { bottom: -1px; right: -1px; border-width: 0 1px 1px 0; }
  .dz-main {
    font-size: 11px;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: #3a3a3a;
    transition: color 0.2s;
  }
  .dz:hover .dz-main, .dz.over .dz-main { color: #999; }
  .dz-sub {
    margin-top: 9px;
    font-size: 10px;
    letter-spacing: 0.18em;
    color: #222;
    text-transform: uppercase;
    transition: color 0.2s;
  }
  .dz:hover .dz-sub, .dz.over .dz-sub { color: #444; }
  .dz-loaded { font-size: 10px; color: #3a3a3a; letter-spacing: 0.2em; text-transform: uppercase; margin-top: 5px; }

  .processing {
    text-align: center;
    padding: 48px;
    font-size: 10px;
    letter-spacing: 0.3em;
    color: #2e2e2e;
    text-transform: uppercase;
    animation: breathe 1.6s ease-in-out infinite;
  }
  @keyframes breathe {
    0%,100% { color: #222; }
    50% { color: #666; }
  }

  .out { animation: rise 0.28s ease both; }
  @keyframes rise {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .meta { font-size: 10px; color: #333; letter-spacing: 0.18em; text-transform: uppercase; }
  .actions { display: flex; gap: 10px; align-items: center; }

  .btn-ghost {
    background: transparent;
    border: none;
    color: #2e2e2e;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    padding: 6px 2px;
    transition: color 0.18s;
  }
  .btn-ghost:hover { color: #777; }

  .btn-solid {
    background: #e8e8e8;
    color: #090909;
    border: none;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    padding: 9px 22px;
    transition: background 0.18s, color 0.18s;
  }
  .btn-solid:hover:not(:disabled) { background: #fff; }
  .btn-solid:disabled { background: #1a1a1a; color: #333; cursor: default; }
  .btn-solid.ok { background: #1e1e1e; color: #555; cursor: default; }

  .code-block {
    background: #060606;
    border: 1px solid #141414;
    padding: 22px;
    font-size: 11.5px;
    line-height: 1.75;
    color: #bbb;
    max-height: 520px;
    overflow: auto;
    white-space: pre;
    scrollbar-width: thin;
    scrollbar-color: #1e1e1e transparent;
  }
  .code-block::-webkit-scrollbar { width: 3px; height: 3px; }
  .code-block::-webkit-scrollbar-thumb { background: #222; }

  .exp-ctrl {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 12px;
  }
  .btn-outline {
    background: transparent;
    border: 1px solid #1e1e1e;
    color: #444;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    padding: 6px 14px;
    transition: border-color 0.18s, color 0.18s;
  }
  .btn-outline:hover { border-color: #555; color: #aaa; }

  .sel-count { font-size: 10px; color: #2e2e2e; letter-spacing: 0.15em; text-transform: uppercase; }

  .file-list {
    border: 1px solid #141414;
    max-height: 520px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #1e1e1e transparent;
  }
  .file-list::-webkit-scrollbar { width: 3px; }
  .file-list::-webkit-scrollbar-thumb { background: #1e1e1e; }

  .file-row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 11px 18px;
    border-bottom: 1px solid #0e0e0e;
    cursor: pointer;
    transition: background 0.14s ease;
  }
  .file-row:last-child { border-bottom: none; }
  .file-row:hover { background: rgba(255,255,255,0.025); }
  .file-row.sel { background: rgba(255,255,255,0.04); }

  .chk {
    width: 13px; height: 13px;
    border: 1px solid #252525;
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: border-color 0.15s, background 0.15s;
  }
  .file-row:hover .chk { border-color: #555; }
  .file-row.sel .chk { border-color: #ccc; background: #ccc; }
  .tick {
    width: 7px; height: 7px;
    background: #090909;
    clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
  }

  .fp {
    font-size: 11.5px;
    color: #999;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.14s;
  }
  .file-row:hover .fp { color: #ccc; }
  .file-row.sel .fp { color: #d0d0d0; }

  .fsrc {
    font-size: 9px;
    color: #252525;
    letter-spacing: 0.12em;
    flex-shrink: 0;
    text-transform: uppercase;
    transition: color 0.14s;
  }
  .file-row:hover .fsrc { color: #444; }

  .fsz {
    font-size: 10px;
    color: #282828;
    flex-shrink: 0;
    letter-spacing: 0.1em;
    transition: color 0.14s;
  }
  .file-row:hover .fsz { color: #555; }
`;

function fmtSize(n) {
  if (n < 1024) return n + "b";
  if (n < 1048576) return (n / 1024).toFixed(1) + "kb";
  return (n / 1048576).toFixed(1) + "mb";
}

function buildOutput(list) {
  return list
    .map(f => `// ${"─".repeat(58)}\n// ${f.path}\n// ${"─".repeat(58)}\n\n${f.content}`)
    .join("\n\n\n");
}

export default function App() {
  const [mode, setMode] = useState("concat");
  const [over, setOver] = useState(false);
  const [files, setFiles] = useState([]);
  const [sel, setSel] = useState(new Set());
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [jsready, setJsready] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
    s.onload = () => setJsready(true);
    document.head.appendChild(s);
  }, []);

  const process = useCallback(async (rawFiles) => {
    if (!jsready) return;
    setBusy(true);
    const JSZip = window.JSZip;
    const result = [];

    for (const file of rawFiles) {
      if (file.name.toLowerCase().endsWith(".zip")) {
        try {
          const zip = await new JSZip().loadAsync(file);
          for (const [path, entry] of Object.entries(zip.files)) {
            if (entry.dir) continue;
            let content;
            try { content = await entry.async("string"); }
            catch { content = "[binary — cannot display]"; }
            result.push({ name: path.split("/").pop(), path, content, size: content.length, src: file.name });
          }
        } catch (e) { console.error(e); }
      } else {
        let content;
        try { content = await file.text(); }
        catch { content = "[binary — cannot display]"; }
        result.push({ name: file.name, path: file.name, content, size: file.size, src: null });
      }
    }

    setFiles(result);
    setSel(new Set(result.map((_, i) => i)));
    setBusy(false);
  }, [jsready]);

  const onDrop = useCallback(async (e) => {
    e.preventDefault();
    setOver(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) await process(dropped);
  }, [process]);

  const onInput = async (e) => {
    const f = Array.from(e.target.files);
    if (f.length) await process(f);
    e.target.value = "";
  };

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const toggle = (i) => setSel(prev => {
    const n = new Set(prev);
    n.has(i) ? n.delete(i) : n.add(i);
    return n;
  });

  const toggleAll = () =>
    setSel(sel.size === files.length ? new Set() : new Set(files.map((_, i) => i)));

  const concatOut = buildOutput(files);
  const selOut = buildOutput(files.filter((_, i) => sel.has(i)));
  const hasFiles = files.length > 0;

  return (
    <>
      <style>{CSS}</style>
      <div className="root">
        <div className="modes">
          <button className={`mode-btn ${mode === "concat" ? "active" : ""}`} onClick={() => setMode("concat")}>
            Concatenate
          </button>
          <button className={`mode-btn ${mode === "explorer" ? "active" : ""}`} onClick={() => setMode("explorer")}>
            Explorer
          </button>
        </div>

        <div
          className={`dz ${over ? "over" : ""} ${hasFiles ? "compact" : ""}`}
          onDrop={onDrop}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onClick={() => inputRef.current?.click()}
        >
          <div className="dz-corner tl" /><div className="dz-corner tr" />
          <div className="dz-corner bl" /><div className="dz-corner br" />
          <input ref={inputRef} type="file" multiple style={{ display: "none" }} onChange={onInput} />
          {hasFiles ? (
            <>
              <div className="dz-main">{over ? "Drop to replace" : "Drop new files · click to browse"}</div>
              <div className="dz-loaded">{files.length} file{files.length !== 1 ? "s" : ""} loaded</div>
            </>
          ) : (
            <>
              <div className="dz-main">{over ? "Release to process" : "Drop files or zip archives"}</div>
              <div className="dz-sub">Any file type · Multiple zips · No limit</div>
            </>
          )}
        </div>

        {busy && <div className="processing">Processing files —</div>}

        {!busy && hasFiles && (
          <div className="out" key={mode}>
            {mode === "concat" ? (
              <>
                <div className="toolbar">
                  <span className="meta">{files.length} file{files.length !== 1 ? "s" : ""} · {fmtSize(concatOut.length)}</span>
                  <div className="actions">
                    <button className="btn-ghost" onClick={() => { setFiles([]); setSel(new Set()); }}>Clear</button>
                    <button className={`btn-solid ${copied ? "ok" : ""}`} onClick={() => copy(concatOut)}>
                      {copied ? "Copied ✓" : "Copy All"}
                    </button>
                  </div>
                </div>
                <pre className="code-block">{concatOut}</pre>
              </>
            ) : (
              <>
                <div className="toolbar">
                  <span className="meta">{files.length} file{files.length !== 1 ? "s" : ""}</span>
                  <div className="actions">
                    <button className="btn-ghost" onClick={() => { setFiles([]); setSel(new Set()); }}>Clear</button>
                    <button
                      className={`btn-solid ${copied ? "ok" : ""}`}
                      onClick={() => copy(selOut)}
                      disabled={sel.size === 0}
                    >
                      {copied ? "Copied ✓" : `Copy${sel.size > 0 ? ` (${sel.size})` : ""}`}
                    </button>
                  </div>
                </div>
                <div className="exp-ctrl">
                  <button className="btn-outline" onClick={toggleAll}>
                    {sel.size === files.length ? "Deselect All" : "Select All"}
                  </button>
                  <span className="sel-count">{sel.size} of {files.length} selected</span>
                </div>
                <div className="file-list">
                  {files.map((f, i) => (
                    <div key={i} className={`file-row ${sel.has(i) ? "sel" : ""}`} onClick={() => toggle(i)}>
                      <div className="chk">{sel.has(i) && <div className="tick" />}</div>
                      <span className="fp">{f.path}</span>
                      {f.src && <span className="fsrc">{f.src}</span>}
                      <span className="fsz">{fmtSize(f.size)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
