import { BookOpen, ChartNoAxesColumn, CircleCheck, Gavel, HandCoins, Landmark, NotebookPen, Star, Target, Timer, Trophy, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { timeRemaining, type LeaderboardEntryDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { Badge } from '@/components/ui/Badge'
import { Page, Section, Tabs } from '@/components/ui/Layout'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { Progress } from '@/components/ui/Track'
import { useFilters } from '@/hooks/useFilters'
import { useChallenges, useLeaderboard, useModules } from './api'
import { ProgressTab } from './ProgressTab'

const TABS = [
  { value: 'progress', label: 'Progress', icon: ChartNoAxesColumn },
  { value: 'learn', label: 'Learn', icon: BookOpen },
  { value: 'challenges', label: 'Challenges', icon: Target },
  { value: 'leaderboard', label: 'Leaderboard', icon: Trophy },
]
const MODULE_ICONS: Record<string, LucideIcon> = { account_balance: Landmark, gavel: Gavel, edit_note: NotebookPen, payments: HandCoins }

function Learn() {
  return (
    <Section title="Civic Education" subtitle="Learn about local governance and your rights as a citizen">
      <QueryView query={useModules()} skeleton={<CardSkeleton />}>
        {(modules) => (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {modules.map((m) => {
              const Icon = MODULE_ICONS[m.iconName] ?? BookOpen
              return (
                <li key={m.id} className="card lift relative p-5">
                  <span className="bg-primary-soft text-primary-ink grid size-11 place-items-center rounded-control">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-card font-semibold">
                    <Link to={`/civic/learn/${m.id}`} className="after:absolute after:inset-0">
                      {m.title}
                    </Link>
                  </h3>
                  <p className="text-muted mt-1 text-small">{m.description}</p>
                  <p className="text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption font-medium">
                    <span>{m.category}</span>
                    <span className="flex items-center gap-1">
                      <Star className="text-accent size-3.5 fill-current" aria-hidden />
                      {m.points} points
                    </span>
                    {m.bestScore !== null && <span className="text-success-ink">Best quiz result: {m.bestScore}%</span>}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </QueryView>
    </Section>
  )
}

function Challenges() {
  return (
    <Section title="Active Challenges" subtitle="Complete challenges to earn bonus points!">
      <QueryView query={useChallenges()}>
        {(challenges) => (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {challenges.map((c) => (
              <li key={c.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{c.title}</h3>
                  <Badge tone="accent">+{c.points} pts</Badge>
                </div>
                <p className="text-muted mt-1 mb-4 text-small">{c.description}</p>
                <Progress value={c.current / c.target} label={c.title} color={c.isCompleted ? 'var(--color-success)' : undefined} />
                <p className="text-muted mt-2 flex justify-between text-caption tabular-nums">
                  <span>
                    {Math.min(c.current, c.target)}/{c.target}
                  </span>
                  {c.isCompleted ? (
                    <span className="text-success-ink flex items-center gap-1 font-semibold">
                      <CircleCheck className="size-4" aria-hidden />
                      Completed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Timer className="size-4" aria-hidden />
                      {timeRemaining(c.expiresAt)}
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </Section>
  )
}

const MEDALS = ['bg-accent text-on-accent', 'bg-neutral-soft text-neutral-ink', 'bg-warning-soft text-warning-ink']
const PODIUM = ['order-2 h-32', 'order-1 h-24', 'order-3 h-20']

function Podium({ entries }: { entries: LeaderboardEntryDto[] }) {
  return (
    <ol className="mb-8 flex items-end justify-center gap-3 text-center">
      {entries.map((e, i) => (
        <li key={e.rank} className={`flex max-w-28 min-w-0 flex-1 flex-col justify-end ${PODIUM[i]?.split(' ')[0]}`}>
          <span className="mx-auto">
            <Avatar name={e.displayName} size={i === 0 ? 64 : 52} />
          </span>
          <p className="mt-2 truncate text-small font-semibold">{e.displayName}</p>
          <p className="text-muted text-caption tabular-nums">{e.points} pts</p>
          <span className={`mt-2 grid place-items-center rounded-t-control text-figure font-bold ${MEDALS[i]} ${PODIUM[i]?.split(' ')[1]}`}>
            {e.rank}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Leaderboard() {
  return (
    <QueryView query={useLeaderboard()}>
      {(entries) =>
        entries.length === 0 ? (
          <EmptyState icon={Trophy} title="No rankings yet" message="Earn points to appear here." />
        ) : (
          <>
            <Podium entries={entries.filter((e) => e.rank <= 3).slice(0, 3)} />
            <Section title="Full Rankings">
              <ol className="card rows overflow-hidden">
                {entries.map((e) => (
                  <li key={`${e.rank}-${e.displayName}`} aria-current={e.isMe || undefined} className={`flex items-center gap-3 px-4 py-3 ${e.isMe ? 'bg-primary-soft' : ''}`}>
                    <span className="text-muted w-9 text-center text-small font-semibold tabular-nums">#{e.rank}</span>
                    <Avatar name={e.displayName} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-small font-medium">
                        {e.displayName} {e.isMe && <span className="text-primary-ink">(You)</span>}
                      </p>
                      <p className="text-muted text-caption">
                        {e.issuesReported} {e.issuesReported === 1 ? 'issue' : 'issues'} • {e.badgeCount} {e.badgeCount === 1 ? 'badge' : 'badges'}
                      </p>
                    </div>
                    <span className="text-small font-semibold tabular-nums">{e.points}</span>
                  </li>
                ))}
              </ol>
            </Section>
          </>
        )
      }
    </QueryView>
  )
}

const VIEWS: Record<string, () => React.JSX.Element> = { progress: ProgressTab, learn: Learn, challenges: Challenges, leaderboard: Leaderboard }

export function CivicHubPage() {
  const filters = useFilters()
  const tab = Object.hasOwn(VIEWS, filters.get('tab')) ? filters.get('tab') : 'progress'
  const View = VIEWS[tab]!
  return (
    <Page title="Civic Hub" subtitle="Learn how local government works, and earn points for taking part.">
      <Tabs label="Civic Hub" tabs={TABS} value={tab} onChange={(v) => filters.update({ tab: v })} />
      <View />
    </Page>
  )
}
