# jscuts

Interactive image segmentation in the browser using graph cuts. Pure client-side
JavaScript — no server, no build step, no dependencies beyond Bootstrap for layout.

**[Live demo](https://sotirios-gkountelitsas.github.io/jscuts)**

## How it works

Segmentation is posed as a minimum-cut problem on a graph built over the image:

- **Nodes** — one per pixel, plus a source `S` and a sink `T`.
- **t-links** — each pixel connects to `S` and `T` with capacities derived from
  colour histograms trained on the user's foreground and background strokes.
  Pixels under a seed stroke are given hard capacities so the cut cannot
  separate them from their labelled terminal.
- **n-links** — each pixel connects to its right and bottom neighbours with a
  capacity that falls off with colour difference,
  `w = 50 · exp(−‖Δcolour‖² / 2σ²)`. Similar neighbours are expensive to cut,
  which is what keeps the boundary on real edges.

The minimum cut on this graph is the segmentation. By the max-flow min-cut
theorem it can be found exactly, so the result is a global optimum of the energy
and is reproducible: the same image and the same seeds always give the same
boundary.

## Usage

Paint green strokes on the object and red strokes on the background, then press
Segmentation. The brush size slider helps when seeding large regions — more seed
pixels give a better-conditioned histogram.

Running locally requires a real server, since ES modules are blocked over
`file://`:

```bash
python3 -m http.server
```

Then open <http://localhost:8000>.

## Max-flow implementations

Several solvers were implemented to compare their behaviour on grid graphs.

| File | Algorithm | Status |
| --- | --- | --- |
| `js/Dinic.js` | Dinic's algorithm — BFS level graph, DFS blocking flow | Used by the demo |
| `js/BFS.js` | Ford–Fulkerson with BFS (Edmonds–Karp) | Working, not wired up |
| `js/PushRelabel.js` | Push-relabel with global relabeling | Working, separate graph representation |
| `js/BoykovKolmogorov.js` | Boykov–Kolmogorov | Incomplete — see below |
| `js/BoykovKolmogorovHeuristics.js` | Boykov–Kolmogorov with distance and timestamp heuristics | Incomplete — see below |

Dinic is the default because Edmonds–Karp re-runs a full BFS per augmenting
path, which is impractical on a graph of ~90,000 nodes and ~500,000 edges.

The Boykov–Kolmogorov variants compute a flow but their `inCut` still reads a
`levels` array left over from Dinic that is never assigned, so they cannot yet
produce a segmentation.

`PushRelabel` operates on `ExcessFlowNetwork` / `ExcessFlowVertex`, which carry
per-vertex height and excess, rather than the plain integer node ids the other
solvers use.

## Known limitations

- The solve runs on the main thread, so the page freezes while it computes.
  Moving it to a Web Worker is the next planned change.
- Input images are downscaled to 300 px wide to keep the graph tractable.
- The region model is a fixed 16-bin-per-channel RGB histogram.

## License

MIT — see [LICENSE](LICENSE).
