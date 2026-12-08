import { motion } from 'motion/react';

const NODES = [
  { id: 'n1', x: 110, y: 80, label: 'Engineering', color: '#6366F1' },
  { id: 'n2', x: 320, y: 55, label: 'Registrar Core', color: '#14B8A6' },
  { id: 'n3', x: 560, y: 95, label: 'Data Science', color: '#F59E0B' },
  { id: 'n4', x: 780, y: 60, label: 'Analytics Engine', color: '#E76F51' },
  { id: 'n5', x: 980, y: 110, label: 'Faculty Senate', color: '#6366F1' },
  { id: 'n6', x: 210, y: 210, label: 'Admissions', color: '#14B8A6' },
  { id: 'n7', x: 460, y: 235, label: 'Student Ledger', color: '#F59E0B' },
  { id: 'n8', x: 700, y: 205, label: 'Achievements', color: '#E76F51' },
  { id: 'n9', x: 910, y: 240, label: 'MySQL Cluster', color: '#14B8A6' },
];

const EDGES: { pair: [number, number]; color: string }[] = [
  { pair: [0, 1], color: '#6366F1' },
  { pair: [1, 2], color: '#14B8A6' },
  { pair: [2, 3], color: '#F59E0B' },
  { pair: [3, 4], color: '#E76F51' },
  { pair: [0, 5], color: '#6366F1' },
  { pair: [1, 5], color: '#14B8A6' },
  { pair: [1, 6], color: '#14B8A6' },
  { pair: [2, 6], color: '#F59E0B' },
  { pair: [2, 7], color: '#E76F51' },
  { pair: [3, 7], color: '#F59E0B' },
  { pair: [3, 8], color: '#E76F51' },
  { pair: [4, 8], color: '#6366F1' },
  { pair: [5, 6], color: '#14B8A6' },
  { pair: [6, 7], color: '#F59E0B' },
  { pair: [7, 8], color: '#E76F51' },
];

export function AcademicNetworkBg() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-85"
    >
      <svg
        viewBox="0 0 1100 320"
        preserveAspectRatio="xMidYMin slice"
        className="h-full w-full"
      >
        <defs>
          <pattern id="dark-academic-grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path
              d="M 44 0 L 0 0 0 44"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.035"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="1100" height="320" fill="url(#dark-academic-grid)" />

        {EDGES.map(({ pair: [aIdx, bIdx], color }, idx) => {
          const a = NODES[aIdx];
          const b = NODES[bIdx];
          return (
            <motion.line
              key={`${a.id}-${b.id}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={color}
              strokeOpacity="0.22"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: -16 }}
              transition={{
                repeat: Infinity,
                duration: 6 + (idx % 3),
                ease: 'linear',
              }}
            />
          );
        })}

        {NODES.map((node) => (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r="3.5"
              fill="#090C12"
              stroke={node.color}
              strokeWidth="1.8"
            />
            <text
              x={node.x + 8}
              y={node.y + 3}
              className="fill-slate-400 text-[9px] font-mono"
              opacity="0.7"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
