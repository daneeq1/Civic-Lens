const COLORS: Record<string, string> = { NDC: '#006400', NPP: '#0047AB', CPP: '#DC2626' }

export function PartyBadge({ party }: { party: string }) {
  return (
    <span className="rounded-md px-2 py-0.5 text-label font-semibold text-white" style={{ background: COLORS[party] ?? '#616161' }}>
      {party}
    </span>
  )
}
