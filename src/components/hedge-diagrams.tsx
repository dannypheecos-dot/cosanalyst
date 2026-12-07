import type { ReactNode } from "react";

const ink = "#1a1d23";
const forest = "#1b4332";
const soft = "#dce6df";
const ivory = "#fefefc";
const muted = "#5c6460";
const line = "#d8d8d4";
const brick = "#8f3d32";
const sans = "var(--sans), 'Source Sans 3', 'Segoe UI', system-ui, sans-serif";

function Frame({
  label,
  children,
  height,
}: {
  label: string;
  children: ReactNode;
  height: number;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <svg
      viewBox={`0 0 360 ${height}`}
      role="img"
      aria-labelledby={id}
      style={{ fontFamily: sans }}
    >
      <title id={id}>{label}</title>
      <rect width="360" height={height} fill={ivory} />
      {children}
    </svg>
  );
}

function HedgeLoop() {
  return (
    <Frame label="You buy a call. The market maker sells it, then buys shares to stay neutral." height={430}>
      <rect x="20" y="20" width="320" height="88" rx="10" fill={ivory} stroke={forest} strokeWidth="1.5" />
      <text x="36" y="52" fill={forest} fontSize="13" fontWeight="700" letterSpacing="0.08em">
        1 · YOU
      </text>
      <text x="36" y="80" fill={ink} fontSize="18" fontWeight="650">
        Buy a call
      </text>
      <line x1="180" y1="116" x2="180" y2="140" stroke={forest} strokeWidth="2" />
      <polygon points="172,136 180,150 188,136" fill={forest} />
      <rect x="20" y="158" width="320" height="100" rx="10" fill={ivory} stroke={brick} strokeWidth="1.5" />
      <text x="36" y="190" fill={brick} fontSize="13" fontWeight="700" letterSpacing="0.08em">
        2 · MARKET MAKER
      </text>
      <text x="36" y="218" fill={ink} fontSize="18" fontWeight="650">
        Sells you that call
      </text>
      <text x="36" y="240" fill={muted} fontSize="14">
        They do not want your bet.
      </text>
      <line x1="180" y1="266" x2="180" y2="290" stroke={forest} strokeWidth="2" />
      <polygon points="172,286 180,300 188,286" fill={forest} />
      <rect x="20" y="308" width="320" height="100" rx="10" fill={forest} />
      <text x="36" y="340" fill={soft} fontSize="13" fontWeight="700" letterSpacing="0.08em">
        3 · THE HEDGE
      </text>
      <text x="36" y="368" fill={ivory} fontSize="18" fontWeight="650">
        Buys shares to stay flat
      </text>
      <text x="36" y="390" fill={soft} fontSize="14">
        A rally is no longer their bet.
      </text>
    </Frame>
  );
}

function DeltaDial() {
  return (
    <Frame label="Delta runs from 0 to 1. A higher delta means a larger share hedge." height={390}>
      <text x="20" y="40" fill={ink} fontSize="18" fontWeight="650">
        Delta is a dial from 0 to 1
      </text>
      <line x1="36" y1="88" x2="324" y2="88" stroke={line} strokeWidth="8" strokeLinecap="round" />
      <line x1="36" y1="88" x2="180" y2="88" stroke={forest} strokeWidth="8" strokeLinecap="round" />
      <circle cx="180" cy="88" r="11" fill={forest} />
      <text x="28" y="122" fill={muted} fontSize="14">
        0
      </text>
      <text x="164" y="122" fill={forest} fontSize="14" fontWeight="700">
        0.50
      </text>
      <text x="308" y="122" fill={muted} fontSize="14">
        1
      </text>
      <rect x="20" y="150" width="320" height="64" rx="8" fill={soft} />
      <text x="36" y="176" fill={forest} fontSize="15" fontWeight="700">
        0 · almost no hedge
      </text>
      <text x="36" y="198" fill={muted} fontSize="14">
        The call is far from paying off.
      </text>
      <rect x="20" y="226" width="320" height="64" rx="8" fill={ivory} stroke={forest} strokeWidth="1.5" />
      <text x="36" y="252" fill={forest} fontSize="15" fontWeight="700">
        0.50 · about half
      </text>
      <text x="36" y="274" fill={muted} fontSize="14">
        Hedge about half the shares.
      </text>
      <rect x="20" y="302" width="320" height="64" rx="8" fill={forest} />
      <text x="36" y="328" fill={ivory} fontSize="15" fontWeight="700">
        1 · almost the whole hedge
      </text>
      <text x="36" y="350" fill={soft} fontSize="14">
        The call moves like the shares.
      </text>
    </Frame>
  );
}

function ShareExample() {
  return (
    <Frame label="Illustrative example. Delta 0.50 starts near 50 shares. Delta 0.70 means about 20 more." height={360}>
      <text x="20" y="36" fill={brick} fontSize="12" fontWeight="700" letterSpacing="0.08em">
        EXAMPLE, NOT A REAL ORDER
      </text>
      <text x="20" y="64" fill={ink} fontSize="16">
        One call. A contract controls
      </text>
      <text x="20" y="86" fill={ink} fontSize="16">
        100 shares. Round numbers.
      </text>
      <rect x="20" y="110" width="320" height="68" rx="8" fill={soft} />
      <text x="36" y="138" fill={ink} fontSize="16" fontWeight="650">
        Delta 0.50
      </text>
      <text x="36" y="160" fill={forest} fontSize="15">
        Buy about 50 shares
      </text>
      <line x1="180" y1="186" x2="180" y2="206" stroke={forest} strokeWidth="2" />
      <polygon points="172,202 180,216 188,202" fill={forest} />
      <rect x="20" y="224" width="320" height="68" rx="8" fill={forest} />
      <text x="36" y="252" fill={ivory} fontSize="16" fontWeight="650">
        Price rises. Delta 0.70
      </text>
      <text x="36" y="274" fill={soft} fontSize="15">
        Buy about 20 more. Hedge ≈ 70
      </text>
      <text x="20" y="332" fill={muted} fontSize="14">
        The dealer sold the call, so they buy.
      </text>
    </Frame>
  );
}

function GammaStair() {
  const steps = [
    { x: 28, h: 48, price: "100", shares: "40" },
    { x: 108, h: 84, price: "101", shares: "55" },
    { x: 188, h: 124, price: "102", shares: "72" },
    { x: 268, h: 168, price: "103", shares: "90" },
  ];
  const base = 300;
  return (
    <Frame label="Illustrative staircase. As price rises, the share hedge steps up because of gamma." height={400}>
      <text x="20" y="36" fill={brick} fontSize="12" fontWeight="700" letterSpacing="0.08em">
        EXAMPLE
      </text>
      <text x="20" y="64" fill={ink} fontSize="18" fontWeight="650">
        Gamma makes the hedge climb
      </text>
      {steps.map((step) => (
        <g key={step.price}>
          <rect x={step.x} y={base - step.h} width="64" height={step.h} rx="6" fill={forest} />
          <text x={step.x + 32} y={base - step.h + 22} fill={ivory} fontSize="14" fontWeight="700" textAnchor="middle">
            {step.shares}
          </text>
          <text x={step.x + 32} y={base + 24} fill={muted} fontSize="14" textAnchor="middle">
            {step.price}
          </text>
        </g>
      ))}
      <text x="20" y="356" fill={ink} fontSize="15">
        Each step: buy a few more shares.
      </text>
      <text x="20" y="378" fill={muted} fontSize="14">
        Price along the bottom. Shares on the bars.
      </text>
    </Frame>
  );
}

function GammaSigns() {
  return (
    <Frame label="Long gamma fades a move. Short gamma can add to a move. A tendency, not a promise." height={470}>
      <rect x="16" y="16" width="328" height="210" rx="10" fill={soft} />
      <text x="32" y="48" fill={forest} fontSize="13" fontWeight="700" letterSpacing="0.08em">
        LONG GAMMA
      </text>
      <text x="32" y="78" fill={ink} fontSize="18" fontWeight="650">
        Push back
      </text>
      <text x="32" y="112" fill={ink} fontSize="16">
        Price up → they sell
      </text>
      <text x="32" y="140" fill={ink} fontSize="16">
        Price down → they buy
      </text>
      <text x="32" y="180" fill={forest} fontSize="15">
        Rallies fade. Dips get bought.
      </text>
      <text x="32" y="204" fill={muted} fontSize="14">
        Often a chop day. Not a lock.
      </text>
      <rect x="16" y="242" width="328" height="210" rx="10" fill={ivory} stroke={brick} strokeWidth="1.5" />
      <text x="32" y="274" fill={brick} fontSize="13" fontWeight="700" letterSpacing="0.08em">
        SHORT GAMMA
      </text>
      <text x="32" y="304" fill={ink} fontSize="18" fontWeight="650">
        Chase
      </text>
      <text x="32" y="338" fill={ink} fontSize="16">
        Price up → they buy more
      </text>
      <text x="32" y="366" fill={ink} fontSize="16">
        Price down → they sell more
      </text>
      <text x="32" y="406" fill={brick} fontSize="15">
        A move can keep going.
      </text>
      <text x="32" y="430" fill={muted} fontSize="14">
        Not a promise of a trend.
      </text>
    </Frame>
  );
}

function LevelLadder() {
  return (
    <Frame label="Illustrative ladder. Call wall overhead, where dealers often sell a rip. Gamma flip in the middle. Put wall underneath, where dealers often buy a dip. Arrows show a usual lean, not a forecast." height={500}>
      <text x="20" y="34" fill={brick} fontSize="12" fontWeight="700" letterSpacing="0.08em">
        ILLUSTRATIVE MAP
      </text>
      <line x1="48" y1="56" x2="48" y2="448" stroke={line} strokeWidth="2" />
      <circle cx="48" cy="100" r="8" fill={forest} />
      <text x="72" y="92" fill={forest} fontSize="16" fontWeight="700">
        Call wall
      </text>
      <text x="72" y="114" fill={muted} fontSize="14">
        Heavy calls overhead
      </text>
      <polygon points="250,78 292,78 292,92 308,92 271,118 234,92 250,92" fill={forest} />
      <text x="214" y="70" fill={forest} fontSize="13">
        Often sell a rip
      </text>
      <circle cx="48" cy="230" r="8" fill={ink} />
      <text x="72" y="222" fill={ink} fontSize="16" fontWeight="700">
        Gamma flip
      </text>
      <text x="72" y="244" fill={muted} fontSize="14">
        The hedge changes job
      </text>
      <line x1="70" y1="268" x2="300" y2="268" stroke={ink} strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="48" cy="360" r="8" fill={brick} />
      <text x="72" y="352" fill={brick} fontSize="16" fontWeight="700">
        Put wall
      </text>
      <text x="72" y="374" fill={muted} fontSize="14">
        Heavy puts underneath
      </text>
      <polygon points="250,428 292,428 292,414 308,414 271,388 234,414 250,414" fill={brick} />
      <text x="204" y="456" fill={brick} fontSize="13">
        Often buy a dip
      </text>
    </Frame>
  );
}

const diagrams = {
  "hedge-loop": HedgeLoop,
  "delta-dial": DeltaDial,
  "share-example": ShareExample,
  "gamma-stair": GammaStair,
  "gamma-signs": GammaSigns,
  "level-ladder": LevelLadder,
} as const;

export function HedgeDiagram({ id }: { id: keyof typeof diagrams }) {
  const View = diagrams[id];
  return <View />;
}
