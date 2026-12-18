interface AirlineEmblemProps {
  code: string;
  name: string;
}

const AIRLINE_STYLES: Record<string, { bg: string; fg: string; accent: string }> = {
  '6E': { bg: '#EEF2FF', fg: '#1E3A8A', accent: '#2563EB' },
  AI: { bg: '#FEF2F2', fg: '#7F1D1D', accent: '#DC2626' },
  QP: { bg: '#FFF7ED', fg: '#7C2D12', accent: '#EA580C' },
  EK: { bg: '#FEF2F2', fg: '#991B1B', accent: '#B91C1C' },
  SQ: { bg: '#FEFCE8', fg: '#713F12', accent: '#CA8A04' },
};

export function AirlineEmblem({ code, name }: AirlineEmblemProps) {
  const palette = AIRLINE_STYLES[code] ?? {
    bg: '#F0FDFA',
    fg: '#0B1F3A',
    accent: '#0D9488',
  };

  return (
    <div
      className="w-10 h-10 rounded-lg border border-[#E5E2DC] flex items-center justify-center shrink-0"
      style={{ backgroundColor: palette.bg }}
      aria-label={`${name} emblem`}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M4 16L13.5 5L20 9.5L11.5 18.5L4 16Z"
          stroke={palette.accent}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <text
          x="12"
          y="15"
          textAnchor="middle"
          fontSize="7"
          fontWeight="700"
          fill={palette.fg}
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {code}
        </text>
      </svg>
    </div>
  );
}
