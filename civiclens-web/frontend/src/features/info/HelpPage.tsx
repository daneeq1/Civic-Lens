import { ChevronDown, PhoneCall } from 'lucide-react'
import { Page } from '@/components/ui/Layout'
import { Notice } from '@/components/ui/Notice'

const QUESTIONS = [
  {
    title: 'How do I report an issue?',
    text: 'Press the green "Report Issue" button. Choose region, constituency and category, describe the problem, mark the place on the map and add photos if you have some. You then receive a tracking number such as ISS-2026-000001.',
  },
  {
    title: 'What happens after I report?',
    text: 'Every report goes to a department according to its category. It moves from Submitted to Acknowledged, In Progress and Resolved. You are notified whenever its status changes or an official publishes progress.',
  },
  {
    title: 'Who can see my name?',
    text: 'Members of CivicLens see the name on your reports and comments. Switch on "Report Anonymously" in the report form to hide it, including from officials and administrators.',
  },
  {
    title: 'The website does not find my location',
    text: 'Browsers ask before sharing a location. If you declined, allow it in the settings of your browser for this website. You can always tap the place on the map or type the coordinates instead.',
  },
  {
    title: 'Can I change or withdraw a report?',
    text: 'You can withdraw a report until work on it starts. To add information, write a comment below it.',
  },
  {
    title: 'I am an official. When can I respond to issues?',
    text: 'An administrator approves every official account first. Afterwards you find the issues of your area under Issues, In My Area.',
  },
  {
    title: 'I forgot my password',
    text: 'Choose "Forgot Password?" on the sign-in page. The link in the email works for a limited time and only once.',
  },
  {
    title: 'How do I earn points?',
    text: 'Reports, votes, quizzes and challenges earn points. Look at the Civic Hub for your level, badges and current challenges.',
  },
]

export function HelpPage() {
  return (
    <Page title="Help & Support" subtitle="Answers to the questions people ask most." width="narrow">
      <Notice role="note" tone="danger" icon={PhoneCall} className="mb-7">
        CivicLens is not an emergency service. In danger, call{' '}
        <a href="tel:112" className="font-bold underline">
          112
        </a>
        .
      </Notice>
      <div className="card rows overflow-hidden">
        {QUESTIONS.map(({ title, text }) => (
          <details key={title} className="group">
            <summary className="hover:bg-hover flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-medium transition-colors focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
              {title}
              <ChevronDown className="text-muted size-4.5 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden />
            </summary>
            <p className="text-ink-2 animate-drop max-w-prose px-5 pt-1 pb-5">{text}</p>
          </details>
        ))}
      </div>
    </Page>
  )
}
