"""Emit a synthetic OpenAI Agents SDK trace locally without running an agent."""

import json

from agents import function_span, set_trace_processors, trace


def main():
    set_trace_processors([])
    with trace("Offline fixture") as recording:
        with function_span("fixture-tool", input="fixture-input") as span:
            span.set_error({"message": "fixture-error", "data": {"example": True}})
        print(json.dumps(recording.export(), separators=(",", ":")))
        print(json.dumps(span.export(), separators=(",", ":")))


if __name__ == "__main__":
    main()
