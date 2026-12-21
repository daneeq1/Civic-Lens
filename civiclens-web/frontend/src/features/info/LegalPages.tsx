import { Page } from '@/components/ui/Layout'

type Part = { title: string; text: string[] }

const TERMS: Part[] = [
  { title: 'Using CivicLens', text: ['CivicLens lets residents report civic issues in Ghana, discuss them and follow how they are resolved. It is not an emergency service; in danger, call 112.'] },
  { title: 'Your account', text: ['Give correct information and keep your password to yourself. You are responsible for what is done with your account.', 'Accounts of officials are approved by an administrator. Claiming an office you do not hold leads to suspension.'] },
  { title: 'Your reports and posts', text: ['Report only what you believe to be true. Do not post insults, threats, private details of other people, or photos you may not share.', 'Administrators may remove content that breaks these rules and suspend accounts.'] },
  { title: 'Public use', text: ['Title, category, place and status of reports are published as open data without your name.'] },
  { title: 'No guarantee', text: ['CivicLens passes reports on. Whether and when an issue is resolved is decided by the responsible authority.'] },
]
const POLICY: Part[] = [
  { title: 'What is stored', text: ['Your name, email address and, if you give them, phone number, region, district and photo.', 'Your reports with place and photos, comments, votes, forum posts and service requests.', 'Sign-ins and important actions with time, IP address and browser, to protect accounts.', 'For identity checks: card number and date of birth. The card number is erased when the review is finished.'] },
  { title: 'Who can see it', text: ['Members see your name with your reports, comments and posts. Anonymous reports show no name to anybody else, including officials and administrators.', 'Administrators can see accounts and the activity log. Staff see the service requests they process.', 'Open data contains no names, photos or descriptions.'] },
  { title: 'Cookies and other services', text: ['One cookie keeps you signed in. There is no advertising and no tracking.', 'Maps are loaded from a map provider, which receives your IP address and the part of the map you look at.', 'If address lookup is switched on, the coordinates you choose are sent to the lookup service without your name.'] },
  { title: 'Your rights', text: ['Under Data Privacy in the settings you can download all your data, see your activity, and delete your account. Public contributions then stay without your name.', 'The Data Protection Act, 2012 (Act 843) gives you further rights, including a complaint to the Data Protection Commission of Ghana.'] },
]

function Legal({ title, parts }: { title: string; parts: Part[] }) {
  return (
    <Page title={title} width="narrow">
      <article className="max-w-prose space-y-8 leading-relaxed">
        {parts.map((p) => (
          <section key={p.title}>
            <h2 className="mb-2 text-section font-semibold">{p.title}</h2>
            {p.text.map((t) => (
              <p key={t} className="text-ink-2 mb-2">
                {t}
              </p>
            ))}
          </section>
        ))}
        <p className="text-muted border-line border-t pt-5 text-small">© 2026 VeritasDan IT Consult</p>
      </article>
    </Page>
  )
}

export const TermsPage = () => <Legal title="Terms of Service" parts={TERMS} />
export const PrivacyPolicyPage = () => <Legal title="Privacy Policy" parts={POLICY} />
