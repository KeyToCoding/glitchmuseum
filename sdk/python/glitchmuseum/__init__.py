"""Run GlitchSpec checks with the canonical GlitchMuseum Node evaluator."""

from __future__ import annotations

import json
from pathlib import Path
import shutil
import subprocess
from typing import Any


class GlitchMuseum:
    """Point to an installed or locally built GlitchMuseum CLI index.js."""

    def __init__(self, cli: str | Path, *, timeout: float = 10):
        self._cli = Path(cli).resolve(strict=True)
        if not self._cli.is_file() or self._cli.suffix != ".js":
            raise ValueError("Choose the trusted GlitchMuseum CLI JavaScript entry point.")
        self._node = shutil.which("node")
        if not self._node:
            raise RuntimeError("Node.js is required to run the GlitchMuseum evaluator.")
        self._timeout = timeout

    def _exchange(self, operation: str, **fields: Any) -> dict[str, Any]:
        request = json.dumps(
            {"operation": operation, **fields}, ensure_ascii=False, allow_nan=False
        ).encode("utf-8")
        if len(request) > 4 * 1024 * 1024:
            raise ValueError("Bridge request exceeds 4 MiB.")
        process = subprocess.run(
            [self._node, str(self._cli), "bridge"],
            input=request,
            capture_output=True,
            timeout=self._timeout,
            check=False,
        )
        if process.returncode:
            raise ValueError("The GlitchMuseum evaluator rejected the request.")
        return json.loads(process.stdout)

    def validate(self, bundle: dict[str, Any]) -> dict[str, Any]:
        return self._exchange("validate", bundle=bundle)

    def verify(self, bundle: dict[str, Any], fixture: dict[str, Any]) -> dict[str, Any]:
        return self._exchange("verify", bundle=bundle, fixture=fixture)

    def compare(
        self, before: dict[str, Any], after: dict[str, Any], *, bundle: dict[str, Any] | None = None
    ) -> dict[str, Any]:
        fields = {"before": before, "after": after}
        if bundle is not None:
            fields["bundle"] = bundle
        return self._exchange("compare", **fields)
