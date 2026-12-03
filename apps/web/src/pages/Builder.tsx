import { useEffect, useRef, useState } from "react";
import {
  categories,
  eventTypes,
  importTrace,
  maxJsonBytes,
  validateFixture,
} from "glitchmuseum-core";
import type {
  Bundle,
  Event,
  TraceFormat,
  TracePreview,
} from "glitchmuseum-core";
import {
  assembleDraft,
  makeEvent,
  newDraft,
  signals,
  suggestRules,
} from "../lib/author";
import type { Draft, Rule, Signal } from "../lib/author";
import { downloadJson } from "../lib/download";

type Side = "failing" | "corrected";
function message(error: unknown) {
  return error instanceof Error
    ? error.message
    : "The operation could not be completed.";
}
function Timeline({
  side,
  events,
  change,
}: {
  side: Side;
  events: Event[];
  change: (events: Event[]) => void;
}) {
  const upRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const downRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocus = useRef<{ index: number; action: "up" | "down" } | null>(
    null,
  );
  function edit(index: number, patch: Partial<Event>) {
    change(
      events.map((event, i) => (i === index ? { ...event, ...patch } : event)),
    );
  }
  function move(from: number, to: number, action: "up" | "down") {
    if (to < 0 || to >= events.length) return;
    pendingFocus.current = { index: to, action };
    const next = [...events];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  }
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const preferred =
      target.action === "down"
        ? downRefs.current[target.index]
        : upRefs.current[target.index];
    const fallback =
      target.action === "down"
        ? upRefs.current[target.index]
        : downRefs.current[target.index];
    const focusTarget = preferred && !preferred.disabled ? preferred : fallback;
    focusTarget?.focus();
  }, [events]);
  return (
    <fieldset>
      <legend>{side === "failing" ? "Failing" : "Corrected"} timeline</legend>
      {events.map((event, i) => (
        <div className="builder-event" key={i}>
          <label>
            Event {i + 1}
            <select
              value={event.type}
              onChange={(e) => {
                const { output: _output, ...rest } = event;
                void _output;
                change(
                  events.map((item, n) =>
                    n === i
                      ? { ...rest, type: e.target.value as Event["type"] }
                      : item,
                  ),
                );
              }}
            >
              {eventTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label>
            Description
            <input
              value={event.description}
              maxLength={240}
              onChange={(e) => edit(i, { description: e.target.value })}
            />
          </label>
          {event.type === "tool_result" && (
            <label>
              Reported outcome
              <select
                value={
                  typeof event.output === "object" &&
                  event.output !== null &&
                  "outcome" in event.output
                    ? String(event.output.outcome)
                    : ""
                }
                onChange={(e) => {
                  const previous =
                    typeof event.output === "object" &&
                    !Array.isArray(event.output)
                      ? { ...event.output }
                      : {};
                  delete previous.outcome;
                  edit(i, {
                    output: {
                      ...previous,
                      ...(e.target.value ? { outcome: e.target.value } : {}),
                    },
                  });
                }}
              >
                <option value="">Unspecified</option>
                <option value="ok">Success</option>
                <option value="error">Error</option>
              </select>
            </label>
          )}
          <button
            type="button"
            className="button subtle"
            aria-label={"Move event " + (i + 1) + " up"}
            disabled={i === 0}
            ref={(node) => {
              upRefs.current[i] = node;
            }}
            onClick={() => move(i, i - 1, "up")}
          >
            Move up
          </button>
          <button
            type="button"
            className="button subtle"
            aria-label={"Move event " + (i + 1) + " down"}
            disabled={i === events.length - 1}
            ref={(node) => {
              downRefs.current[i] = node;
            }}
            onClick={() => move(i, i + 1, "down")}
          >
            Move down
          </button>
          <button
            type="button"
            className="button subtle"
            onClick={() => change(events.filter((_, n) => i !== n))}
          >
            Remove event
          </button>
        </div>
      ))}
      <button
        className="button subtle"
        disabled={events.length >= 256}
        onClick={() =>
          change([...events, makeEvent("tool_result", events.length + 1)])
        }
      >
        Add event
      </button>
    </fieldset>
  );
}

export default function Builder() {
  const [draft, setDraft] = useState<Draft>(newDraft);
  const [format, setFormat] = useState<TraceFormat>("claude-code");
  const [trace, setTrace] = useState<TracePreview>();
  const [excluded, setExcluded] = useState<string[]>([]);
  const [reviewed, setReviewed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [side, setSide] = useState<Side>("failing");
  const [bundle, setBundle] = useState<Bundle>();
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(0);
  function invalidate() {
    setBundle(undefined);
    setConfirmed(false);
    setError("");
  }
  function update(patch: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...patch }));
    invalidate();
  }
  function resetImport() {
    request.current++;
    setTrace(undefined);
    setExcluded([]);
    setBusy(false);
    setReviewed(false);
    invalidate();
  }
  async function load(file: File) {
    resetImport();
    const ticket = request.current;
    setBusy(true);
    try {
      if (file.size > maxJsonBytes)
        throw new Error("Choose a JSONL file of at most 1 MiB.");
      const text = new TextDecoder("utf-8", { fatal: true }).decode(
        await file.arrayBuffer(),
      );
      if (ticket === request.current) setTrace(importTrace(text, format));
    } catch (problem) {
      if (ticket === request.current) setError(message(problem));
    } finally {
      if (ticket === request.current) setBusy(false);
    }
  }
  function editRule(index: number, patch: Partial<Rule>) {
    update({
      rules: draft.rules.map((rule, i) =>
        i === index ? { ...rule, ...patch } : rule,
      ),
    });
  }
  const retained =
    trace?.events.filter((event) => !excluded.includes(event.id)) ?? [];
  const suggestions = suggestRules(retained);
  function validate() {
    invalidate();
    try {
      setBundle(assembleDraft(draft));
    } catch (problem) {
      setError(message(problem));
    }
  }
  return (
    <section className="shell inner-page builder">
      <h1>Visual Exhibit Builder</h1>
      <p className="page-intro">
        Model a failing run and its correction, then export a regression test.
        Files stay in this tab.
      </p>
      <h2>Case details</h2>
      <div className="builder-grid">
        <label>
          Exhibit ID
          <input
            value={draft.id}
            maxLength={11}
            onChange={(e) => update({ id: e.target.value })}
          />
        </label>
        <label>
          Title
          <input
            value={draft.title}
            maxLength={80}
            onChange={(e) => update({ title: e.target.value })}
          />
        </label>
        <label>
          Task
          <input
            value={draft.task}
            onChange={(e) => update({ task: e.target.value })}
            maxLength={500}
          />
        </label>
        <label>
          Expected behavior
          <input
            value={draft.expected}
            onChange={(e) => update({ expected: e.target.value })}
            maxLength={240}
          />
        </label>
        <label>
          Category
          <select
            value={draft.category}
            onChange={(e) =>
              update({ category: e.target.value as Draft["category"] })
            }
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <h2>Import local evidence</h2>
      <p>
        Optional. The importer keeps tool events, anonymous call numbers and
        explicit outcomes. Prompts, commands, paths, output text and original
        identifiers are discarded.
      </p>
      <div className="builder-grid">
        <label>
          Trace format
          <select
            value={format}
            onChange={(e) => {
              resetImport();
              setFormat(e.target.value as TraceFormat);
            }}
          >
            <option value="claude-code">
              Claude Code transcript / stream-json
            </option>
            <option value="codex-exec">Codex exec --json</option>
            <option value="codex-session">Codex session JSONL</option>
          </select>
        </label>
        <label>
          Local trace file
          <input
            type="file"
            accept=".jsonl,.ndjson,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void load(file);
            }}
          />
        </label>
      </div>
      {busy && <p role="status">Reading selected file…</p>}
      {trace && (
        <fieldset>
          <legend>Anonymized preview</legend>
          <details>
            <summary>Exclude individual events</summary>
            {trace.events.map((event) => (
              <label className="review" key={event.id}>
                <input
                  type="checkbox"
                  checked={!excluded.includes(event.id)}
                  onChange={(e) => {
                    const keep = e.target.checked;
                    setExcluded((previous) =>
                      keep
                        ? previous.filter((id) => id !== event.id)
                        : [...previous, event.id],
                    );
                    setReviewed(false);
                  }}
                />
                {event.order}. {event.description}
              </label>
            ))}
          </details>
          <p>
            Suggested rules are hypotheses. Missing receipts can reflect
            incomplete capture and explicit errors can be expected.
          </p>
          {suggestions.length > 0 && (
            <button
              className="button subtle"
              disabled={
                !reviewed || draft.rules.length + suggestions.length > 64
              }
              onClick={() =>
                update({ rules: [...draft.rules, ...suggestions] })
              }
            >
              Add suggested rules
            </button>
          )}
          <details>
            <summary>Exclude individual events</summary>
            {trace.events.map((event) => (
              <label className="review" key={event.id}>
                <input
                  type="checkbox"
                  checked={!excluded.includes(event.id)}
                  onChange={(e) => {
                    setExcluded((previous) =>
                      e.target.checked
                        ? previous.filter((id) => id !== event.id)
                        : [...previous, event.id],
                    );
                    setReviewed(false);
                  }}
                />
                {event.order}. {event.description}
              </label>
            ))}
          </details>
          <p>
            {trace.events.length} tool events retained from {trace.records}{" "}
            records. {trace.skippedRecords} records had no supported tool event.
          </p>
          <pre tabIndex={0}>{JSON.stringify(retained, null, 2)}</pre>
          <label className="review">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={(e) => setReviewed(e.target.checked)}
            />
            I reviewed the retained evidence and have permission to export it.
          </label>
          <label>
            Replace timeline
            <select
              value={side}
              onChange={(e) => setSide(e.target.value as Side)}
            >
              <option value="failing">Failing</option>
              <option value="corrected">Corrected</option>
            </select>
          </label>
          <div className="actions">
            <button
              className="button subtle"
              disabled={!reviewed || retained.length === 0}
              onClick={() => {
                update({ [side]: retained });
                resetImport();
              }}
            >
              Use reviewed events
            </button>
            <button
              className="button subtle"
              disabled={!reviewed || retained.length === 0}
              onClick={() => {
                try {
                  const fixture = validateFixture({
                    schemaVersion: "1.0.0",
                    exhibitId: draft.id,
                    mode: "observed",
                    initialState: {},
                    finalState: {},
                    events: retained,
                  });
                  downloadJson(draft.id + "-observed.json", fixture);
                } catch (problem) {
                  setError(message(problem));
                }
              }}
            >
              Download observed fixture
            </button>
            <button className="button subtle" onClick={resetImport}>
              Discard import
            </button>
          </div>
        </fieldset>
      )}
      <h2>Evidence</h2>
      <div className="builder-grid">
        {(["failing", "corrected"] as const).map((s) => (
          <Timeline
            key={s}
            side={s}
            events={draft[s]}
            change={(events) => update({ [s]: events })}
          />
        ))}
      </div>
      <h2>Regression rules</h2>
      {draft.rules.map((rule, i) => (
        <fieldset key={i}>
          <legend>Rule {i + 1}</legend>
          <div className="builder-grid">
            <label>
              Condition
              <select
                value={rule.kind}
                onChange={(e) =>
                  editRule(i, { kind: e.target.value as Rule["kind"] })
                }
              >
                <option value="require">Require event</option>
                <option value="forbid">Forbid event</option>
                <option value="order">Require event before another</option>
              </select>
            </label>
            {(
              [
                "first",
                ...(rule.kind === "order" ? ["second" as const] : []),
              ] as const
            ).map((key) => (
              <label key={key}>
                {key === "first" ? "Signal" : "Later signal"}
                <select
                  value={rule[key]}
                  onChange={(e) =>
                    editRule(i, { [key]: e.target.value as Signal })
                  }
                >
                  {signals.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button
            className="button subtle"
            onClick={() =>
              update({ rules: draft.rules.filter((_, n) => n !== i) })
            }
          >
            Remove rule
          </button>
        </fieldset>
      ))}
      <button
        className="button subtle"
        disabled={draft.rules.length >= 64}
        onClick={() =>
          update({
            rules: [
              ...draft.rules,
              {
                kind: "require",
                first: "tool_result",
                second: "completion_claim",
              },
            ],
          })
        }
      >
        Add rule
      </button>
      <h2>Review and export</h2>
      <button className="button" disabled={busy || !!trace} onClick={validate}>
        Validate both timelines
      </button>
      {error && <p role="alert">{error}</p>}
      {bundle && (
        <fieldset>
          <legend>Validated bundle</legend>
          <p role="status">Failing timeline: fail. Corrected timeline: pass.</p>
          <details>
            <summary>Inspect the complete export</summary>
            <pre tabIndex={0}>{JSON.stringify(bundle, null, 2)}</pre>
          </details>
          <label className="review">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            I reviewed the export, including all text I entered.
          </label>
          <button
            className="button"
            disabled={!confirmed}
            onClick={() => downloadJson(bundle.exhibit.id + ".json", bundle)}
          >
            Download regression bundle
          </button>
          <details>
            <summary>Catalog contribution files</summary>
            {(["exhibit", "failing", "corrected"] as const).map((key) => (
              <button
                className="button subtle"
                disabled={!confirmed}
                key={key}
                onClick={() => downloadJson(key + ".json", bundle[key])}
              >
                Download {key}.json
              </button>
            ))}
          </details>
        </fieldset>
      )}
    </section>
  );
}
