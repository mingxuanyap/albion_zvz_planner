const groups = [
  {
    name: "防守坦",
    color: "#38bdf8",
    points: [
      [388, 127],
      [456, 231],
      [503, 367],
      [472, 518],
      [414, 618],
      [695, 43],
      [1036, 404],
      [716, 703],
    ],
  },
  {
    name: "治療",
    color: "#35bf85",
    points: [
      [568, 115],
      [792, 207],
      [896, 272],
      [895, 440],
      [790, 528],
      [591, 593],
    ],
  },
  {
    name: "奧法",
    color: "#ae78eb",
    points: [
      [691, 206],
      [873, 206],
      [876, 332],
      [872, 510],
      [701, 541],
    ],
  },
  {
    name: "進攻坦",
    color: "#e98ba8",
    points: [
      [597, 273],
      [591, 437],
    ],
  },
  {
    name: "輔助",
    color: "#e8c958",
    points: [
      [590, 187],
      [730, 279],
      [777, 331],
      [742, 455],
      [638, 509],
    ],
  },
];

const dpsPoints = [
  [489, 118],
  [643, 169],
  [768, 139],
  [804, 266],
  [815, 484],
  [705, 494],
  [538, 562],
];

const starPath =
  "M0 -19 L6 -6 L19 -6 L9 4 L12 17 L0 10 L-12 17 L-9 4 L-19 -6 L-6 -6 Z";

export default function PositioningDiagram() {
  return (
    <figure className="overflow-hidden rounded-xl border border-[#30373e] bg-[#11161b]">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 1460 790"
          className="block h-auto min-w-[800px] w-full"
          role="img"
          aria-label="ZvZ 團戰相對站位圖"
        >
          <defs>
            <pattern
              id="positioning-grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M40 0H0V40"
                fill="none"
                stroke="#27313a"
                strokeWidth="1"
              />
            </pattern>

            <radialGradient id="enemy-gradient">
              <stop offset="0%" stopColor="#76272e" stopOpacity="0.8" />

              <stop offset="100%" stopColor="#32191e" stopOpacity="0.7" />
            </radialGradient>
          </defs>

          {/* Battle Map Background */}

          <rect width="1460" height="790" fill="#11161b" />

          <rect
            x="16"
            y="16"
            width="1428"
            height="758"
            rx="12"
            fill="url(#positioning-grid)"
            stroke="#30373e"
          />

          {/* Enemy Zerg */}

          <ellipse
            cx="150"
            cy="374"
            rx="115"
            ry="178"
            fill="url(#enemy-gradient)"
            stroke="#dc6770"
            strokeWidth="2"
            strokeDasharray="10 7"
          />

          <text
            x="150"
            y="366"
            textAnchor="middle"
            fill="#ee9ba1"
            fontSize="28"
            fontWeight="bold"
          >
            敵方
          </text>

          <text
            x="150"
            y="400"
            textAnchor="middle"
            fill="#dc6770"
            fontSize="21"
            letterSpacing="4"
          >
            ZERG
          </text>

          {/* Role Positions */}

          {groups.map((group) =>
            group.points.map(([x, y], index) => (
              <g key={`${group.name}-${index}`}>
                <circle
                  cx={x}
                  cy={y}
                  r="19"
                  fill={group.color}
                  opacity="0.09"
                />

                <circle
                  cx={x}
                  cy={y}
                  r="13"
                  fill={group.color}
                  fillOpacity="0.85"
                  stroke={group.color}
                  strokeWidth="2"
                />

                <circle cx={x} cy={y} r="6" fill="#ffffff" opacity="0.12" />
              </g>
            )),
          )}

          {/* DPS */}

          {dpsPoints.map(([x, y], index) => (
            <path
              key={index}
              d={starPath}
              transform={`translate(${x}, ${y})`}
              fill="#e9edf0"
              stroke="#aab6c1"
              strokeWidth="1"
            />
          ))}

          {/* Main Caller No-Stack Area */}

          <circle
            cx="658"
            cy="360"
            r="65"
            fill="#d7b773"
            fillOpacity="0.05"
            stroke="#d7b773"
            strokeWidth="2"
            strokeDasharray="7 6"
          />

          <circle
            cx="658"
            cy="360"
            r="34"
            fill="#30291f"
            stroke="#d7b773"
            strokeWidth="2"
          />

          {/* Caller Crown */}

          <path
            d="
              M638 346
              L648 355
              L658 338
              L668 355
              L678 346
              L673 371
              H643
              Z
            "
            fill="#d7b773"
            stroke="#f4d995"
            strokeWidth="1"
          />

          <rect x="643" y="376" width="30" height="4" rx="2" fill="#d7b773" />

          <text
            x="658"
            y="414"
            textAnchor="middle"
            fill="#d7b773"
            fontSize="17"
          >
            主 CALL
          </text>

          <text
            x="658"
            y="438"
            textAnchor="middle"
            fill="#d7b773"
            fontSize="16"
          >
            旁無人區
          </text>

          {/* Flank Scout Annotation */}

          <path
            d="M737 703 H755 L772 720"
            fill="none"
            stroke="#627583"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          <rect
            x="772"
            y="684"
            width="290"
            height="70"
            rx="8"
            fill="#192129"
            stroke="#344653"
          />

          <text x="790" y="712" fill="#a9ccdf" fontSize="17">
            側翼防坦：找對手 BS
          </text>

          <text x="790" y="738" fill="#8c9aa5" fontSize="16">
            或絞隊（可拉馬找）
          </text>

          {/* Role Legend */}

          <rect
            x="1190"
            y="35"
            width="235"
            height="390"
            rx="12"
            fill="#191f26"
            stroke="#343d45"
          />

          <text x="1215" y="73" fill="#d7b773" fontSize="20" fontWeight="bold">
            職業圖例
          </text>

          <line x1="1215" x2="1400" y1="91" y2="91" stroke="#343d45" />

          {groups.map((group, index) => (
            <g key={group.name}>
              <circle
                cx="1230"
                cy={125 + index * 48}
                r="12"
                fill={group.color}
              />

              <text x="1260" y={132 + index * 48} fill="#bcc6ce" fontSize="20">
                {group.name}
              </text>
            </g>
          ))}

          <path
            d={starPath}
            transform="translate(1230, 365) scale(0.8)"
            fill="#e9edf0"
          />

          <text x="1260" y="372" fill="#bcc6ce" fontSize="20">
            DPS
          </text>
        </svg>
      </div>

      <figcaption className="border-t border-[#30373e] px-4 py-3 text-center text-xs text-[#8c9aa5]">
        團戰相對站位示意圖
        <span className="mt-1 block md:hidden">左右滑動查看完整站位圖</span>
      </figcaption>
    </figure>
  );
}
