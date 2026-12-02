import { useEffect, useRef } from "react";

const width = 126;
const height = 94;
const colors = ["#4e3527", "#96502b", "#d56d32", "#fb923c", "#ffc589"];

function raster(context: CanvasRenderingContext2D, offset: number) {
  context.clearRect(0, 0, width, height);
  for (let y = 6; y < 89; y++) {
    for (let x = 14; x < 111; x++) {
      const row = y - 7;
      const roof = row >= 0 && row < 20 && Math.abs(x - 63) < row * 2.12;
      const cap = y >= 27 && y < 33 && x > 23 && x < 102;
      const column =
        y >= 36 &&
        y < 73 &&
        ((x >= 30 && x < 41) || (x >= 57 && x < 69) || (x >= 85 && x < 96));
      const steps =
        (y >= 74 && y < 79 && x > 24 && x < 101) ||
        (y >= 80 && y < 84 && x > 19 && x < 106) ||
        (y >= 85 && x > 14 && x < 111);
      const noise = ((x * 193 + y * 977) ^ ((x + 29) * (y + 53) * 211)) % 101;
      if (!(roof || cap || column || steps) && (noise < 97 || y < 38)) continue;
      const disrupted = (y >= 46 && y <= 49) || (y >= 61 && y <= 63);
      if (noise < (disrupted ? 34 : 9)) continue;
      const shade =
        roof || cap || column || steps
          ? (noise + (110 - x) / 2) / 34
          : noise % 2;
      context.fillStyle = colors[Math.min(4, Math.floor(shade))]!;
      const shift = disrupted ? (y % 2 ? offset : -offset) : 0;
      context.fillRect(x + shift, y, 1, 1);
    }
  }
}

export function Artifact() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function draw() {
      if (!context) return;
      raster(context, 9);
      if (!reduced.matches) {
        const offsets = [9, 4, 9, 14, 9];
        let phase = 0;
        timer = window.setInterval(() => {
          raster(context, offsets[phase++]!);
          if (phase === offsets.length) window.clearInterval(timer);
        }, 560);
      }
    }
    function reset() {
      window.clearInterval(timer);
      draw();
    }
    draw();
    reduced.addEventListener("change", reset);
    return () => {
      window.clearInterval(timer);
      reduced.removeEventListener("change", reset);
    };
  }, []);
  return (
    <figure className="artifact" aria-hidden="true">
      <div className="artifact-edge">
        <span>GLITCHMUSEUM</span>
        <span>FIG. 01</span>
      </div>
      <div className="artifact-stage">
        <canvas ref={canvas} width={width} height={height} />
      </div>
      <figcaption className="artifact-edge">
        <span>Study of a fragmented museum</span>
        <span>GM</span>
      </figcaption>
    </figure>
  );
}
