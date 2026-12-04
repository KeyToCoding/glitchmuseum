"""Emit one local LangGraph V2 event stream without configuring a model."""

import asyncio
import json
from typing import TypedDict

from langchain_core.tools import tool
from langsmith import tracing_context
from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    value: str


@tool
def fixture_tool(value: str) -> str:
    """Return a deterministic result for the synthetic workflow."""
    return value.upper()


async def run_tool(state: State) -> State:
    return {"value": await fixture_tool.ainvoke({"value": state["value"]})}


async def main():
    graph = StateGraph(State)
    graph.add_node("run_tool", run_tool)
    graph.add_edge(START, "run_tool")
    graph.add_edge("run_tool", END)
    workflow = graph.compile()
    with tracing_context(enabled=False):
        async for record in workflow.astream_events(
            {"value": "fixture-input"}, version="v2"
        ):
            print(json.dumps(record, separators=(",", ":"), default=str))


if __name__ == "__main__":
    asyncio.run(main())
