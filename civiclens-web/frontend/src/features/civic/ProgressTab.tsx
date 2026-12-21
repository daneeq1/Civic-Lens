import { Award, Flame, Star } from 'lucide-react'
import { timeAgo, type ProgressDto } from '@civiclens/shared'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Section } from '@/components/ui/Layout'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { Progress } from '@/components/ui/Track'
import { useProgress } from './api'

const REASONS: Record<string, string> = {
  report: 'Reported an issue',
  vote: 'Voted on community issue',
  quiz: 'Completed a quiz',
  badge: 'Earned a badge',
  challenge: 'Completed a challenge',
}

function Level({ progress: p }: { progress: ProgressDto }) {
  return (
    <section aria-label="Level" className="card overflow-hidden p-5 sm:p-7">
      <div className="flex items-center gap-8">
        <span className="lens bg-accent-soft text-accent-ink m-6 grid size-16 shrink-0 place-items-center rounded-full text-figure font-bold tabular-nums">{p.level}</span>
        <div>
          <p className="text-title font-bold">{p.levelTitle}</p>
          <p className="text-muted mt-1 flex items-center gap-1.5 tabular-nums">
            <Star className="text-accent size-4 fill-current" aria-hidden />
            {p.points} points
          </p>
        </div>
      </div>
      <div className="text-muted mt-3 mb-2 flex justify-between text-small font-medium">
        <span>Level {p.level}</span>
        <span>Level {p.level + 1}</span>
      </div>
      <Progress value={p.levelProgress} label="Progress to the next level" color="var(--color-accent)" />
      <p className="text-muted mt-2 text-small">{p.pointsToNextLevel} points to next level</p>
    </section>
  )
}

export function ProgressTab() {
  return (
    <QueryView query={useProgress()} skeleton={<DetailSkeleton />}>
      {(p) => (
        <>
          <Level progress={p} />
          <section aria-label="Streak" className="card mt-4 mb-9 flex items-center gap-4 p-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-warning-soft text-warning-ink">
              <Flame className="size-6" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{p.streak} Day Streak</p>
              <p className="text-muted text-small">Keep it up! Stay active to maintain your streak.</p>
            </div>
          </section>
          <Section title="Your Badges">
            {p.badges.length === 0 ? (
              <EmptyState icon={Award} title="No badges yet" message="Complete activities to earn badges!" />
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.badges.map((b) => (
                  <li key={b.code} className="card p-5">
                    <Award className="text-accent size-8" strokeWidth={1.75} aria-hidden />
                    <p className="mt-3 text-small font-semibold">{b.name}</p>
                    <p className="text-muted text-caption">{b.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          <Section title="Recent Activity">
            {p.recent.length === 0 ? (
              <p className="text-muted text-small">Report, vote or learn to earn your first points.</p>
            ) : (
              <ul className="card rows px-4">
                {p.recent.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="text-small font-medium">{REASONS[r.reason] ?? r.reason}</p>
                      <p className="text-muted truncate text-caption">{[r.detail, timeAgo(r.createdAt)].filter(Boolean).join(' · ')}</p>
                    </div>
                    <span className="text-success-ink shrink-0 text-small tabular-nums font-semibold">+{r.points} pts</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </QueryView>
  )
}
