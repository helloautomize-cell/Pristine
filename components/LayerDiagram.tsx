const LAYERS = [
  { label: "Outer skin", y: 46, h: 30, rx: 8, ty: 65 },
  { label: "Upper dermis", y: 76, h: 50, rx: 0, ty: 105 },
  { label: "Deep dermis and roots", y: 126, h: 62, rx: 0, ty: 161 },
  { label: "Fat and muscle", y: 188, h: 58, rx: 8, ty: 221 },
] as const;

const TIP_Y = [61, 101, 157, 217] as const;

/** Skin-depth diagram: which layers a treatment reaches. */
export function LayerDiagram({
  layers,
  note,
}: {
  layers: number[];
  note: string;
}) {
  const on = new Set(layers);
  const deepest = layers.length ? Math.max(...layers) : 0;
  const tipY = TIP_Y[deepest];

  return (
    <div className="layers">
      <div className="lhead">
        <b>Where it works</b>
        <span>{note}</span>
      </div>
      <svg className="lsvg" viewBox="0 0 360 262" aria-hidden="true">
        {LAYERS.map((l, i) => (
          <g className={on.has(i) ? "ly on" : "ly"} key={l.label}>
            <rect x="150" y={l.y} width="196" height={l.h} rx={l.rx} />
            <text x="136" y={l.ty} textAnchor="end">
              {l.label}
            </text>
          </g>
        ))}
        <path className="fol" d="M186 46 C 184 90 188 130 186 150" />
        <ellipse className="fol" cx="186" cy="154" rx="4" ry="6" />
        <path className="fol" d="M248 46 C 246 90 250 130 248 162" />
        <ellipse className="fol" cx="248" cy="166" rx="4" ry="6" />
        <path className="fol" d="M310 46 C 308 90 312 130 310 156" />
        <ellipse className="fol" cx="310" cy="160" rx="4" ry="6" />
        <path className="probe" d={`M248 8 V ${tipY}`} />
        <circle className="tip" cx="248" cy={tipY} r="6" />
        <circle className="ring" cx="248" cy={tipY} r="14" />
      </svg>
    </div>
  );
}
