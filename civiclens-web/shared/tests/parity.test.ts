/** Every expectation here was produced by the original Dart code (scripts/flutter-parity). */
import { describe, expect, it } from 'vitest'
import golden from './golden.json'
import {
  ALL_CONSTITUENCIES, BADGES, GHANA_CARD_PATTERN, PRIORITIES, DEPARTMENTS, agencyStatusMeta, buildIssueStats,
  earnedBadgeCodes, getCabinetMinistersForCategory, getConstituencyWithMP, getLocalGovernmentOffice,
  getPrimaryCabinetMinister, initials, isOfficialRole, levelFor, levelTitle, partySeatCounts,
  pointsToNextLevel, quizPoints, routeIssue, searchConstituencies, searchMPs, statusProgress,
} from '../src'

describe('parity with the Flutter application', () => {
  it('has the same constituencies, MPs and seat counts', () => {
    expect(ALL_CONSTITUENCIES).toHaveLength(golden.constituencies.total)
    expect(partySeatCounts()).toEqual(golden.constituencies.partySeatCounts)
    for (const [name, expected] of Object.entries(golden.constituencies.withMp)) {
      expect(getConstituencyWithMP(name)).toEqual(expected)
    }
  })

  it('searches constituencies and MPs the same way', () => {
    for (const [q, names] of Object.entries(golden.constituencies.search)) {
      expect(searchConstituencies(q).map((c) => c.name)).toEqual(names)
    }
    for (const [q, names] of Object.entries(golden.constituencies.searchMPs)) {
      expect(searchMPs(q).map((c) => c.name)).toEqual(names)
    }
  })

  it('directs issues to the same ministers and offices', () => {
    for (const [category, ministry] of Object.entries(golden.officials.primaryMinister)) {
      expect(getPrimaryCabinetMinister(category)?.ministry ?? null).toBe(ministry)
    }
    for (const [category, ministries] of Object.entries(golden.officials.ministriesForCategory)) {
      expect(getCabinetMinistersForCategory(category).map((m) => m.ministry)).toEqual(ministries)
    }
    for (const { result, ...where } of golden.officials.localOffice) {
      expect(getLocalGovernmentOffice(where)).toBe(result)
    }
  })

  it.each(golden.routing)('routes "$title" ($category) to $department / $priority', (c) => {
    const { department, priority } = routeIssue(c)
    expect(department).toBe(c.departmentCode)
    expect(DEPARTMENTS[department]).toBe(c.department)
    expect(PRIORITIES[priority]).toMatchObject({ label: c.priority, responseTimeHours: c.hours })
  })

  it.each(golden.levels)('computes the level at $points points', ({ points, level, title, toNext }) => {
    expect(levelFor(points)).toBe(level)
    expect(levelTitle(level)).toBe(title)
    expect(pointsToNextLevel(points)).toBe(toNext)
  })

  it.each(golden.quiz)('awards quiz points for $correct of $total', ({ correct, total, points }) => {
    expect(quizPoints(correct, total)).toBe(points)
  })

  it.each(golden.badges)('awards badges for $reportCount reports, $voteCount votes', (c) => {
    const codes = earnedBadgeCodes(c)
    expect([...codes].sort()).toEqual([...c.codes].sort())
    expect(BADGES.filter((b) => codes.includes(b.code)).reduce((s, b) => s + b.points, 0)).toBe(c.points)
  })

  it.each(golden.stats)('computes statistics like the original (rate $stats.resolutionRate)', ({ issues, stats }) => {
    const count = (key: 'status' | 'category') =>
      issues.reduce<Record<string, number>>((acc, i) => ({ ...acc, [i[key]]: (acc[i[key]] ?? 0) + 1 }), {})
    expect(buildIssueStats(count('status'), count('category'))).toEqual(stats)
  })

  it('keeps the display helpers', () => {
    for (const [s, value] of Object.entries(golden.statusProgress)) expect(statusProgress(s)).toBe(value)
    for (const [n, value] of Object.entries(golden.initials)) expect(initials(n)).toBe(value)
    for (const [r, value] of Object.entries(golden.isOfficial)) expect(isOfficialRole(r)).toBe(value)
    for (const [s, value] of Object.entries(golden.agencyStatus)) expect(agencyStatusMeta(s)).toEqual(value)
  })

  it('accepts the same Ghana Card numbers', () => {
    for (const [n, valid] of Object.entries(golden.ghanaCardFormat)) {
      expect(GHANA_CARD_PATTERN.test(n.toUpperCase())).toBe(valid)
    }
  })
})
