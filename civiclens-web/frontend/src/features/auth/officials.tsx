import type { SelfRegisterRole } from '@civiclens/shared'

export type OfficialRole = Exclude<SelfRegisterRole, 'citizen'>
interface OfficialText {
  title: string
  intro: string
  section: string
  sectionHint: string
  email: string
  emailHint: string
  notice: string
  confirmation: string | null
  button: string
}

const verification = (what: string) =>
  `Your account will require verification before you can officially respond to ${what} issues. Our team will verify your identity within 24-48 hours.`

export const OFFICIAL_TEXT: Record<OfficialRole, OfficialText> = {
  mp: {
    title: 'MP Registration',
    intro: 'Register to view and respond to issues in your constituency',
    section: 'Your Constituency',
    sectionHint: 'Select the constituency you represent',
    email: 'Official Email Address',
    emailHint: 'e.g., name@parliament.gh',
    notice: verification('constituency'),
    confirmation: 'an elected Member of Parliament',
    button: 'Register as MP',
  },
  regional_minister: {
    title: 'Regional Minister Registration',
    intro: 'Register to oversee and respond to issues in your region',
    section: 'Your Region',
    sectionHint: 'Select the region you administer',
    email: 'Official Email Address',
    emailHint: 'e.g., name@gov.gh',
    notice: verification('regional'),
    confirmation: 'an appointed Regional Minister',
    button: 'Register as Regional Minister',
  },
  cabinet_minister: {
    title: 'Cabinet Minister Registration',
    intro: 'Register to view and respond to issues in your sector',
    section: 'Your Ministry',
    sectionHint: 'Select the ministry you head',
    email: 'Official Email Address',
    emailHint: 'e.g., name@gov.gh',
    notice: verification('sector'),
    confirmation: 'an appointed Cabinet Minister',
    button: 'Register as Cabinet Minister',
  },
  police_officer: {
    title: 'Police Officer Registration',
    intro: 'Register to read and handle confidential reports to the Ghana Police Service',
    section: 'Your Service',
    sectionHint: 'An administrator checks these details before you can read any report',
    email: 'Official Email Address',
    emailHint: 'e.g., name@police.gov.gh',
    notice:
      'Your account will be checked before you can read reports. Until then you can use CivicLens like every citizen. You will never see who sent an anonymous report.',
    confirmation: 'a serving officer of the Ghana Police Service',
    button: 'Register as Police Officer',
  },
  immigration_officer: {
    title: 'Immigration Officer Registration',
    intro: 'Register to read and handle confidential reports to the Ghana Immigration Service',
    section: 'Your Service',
    sectionHint: 'An administrator checks these details before you can read any report',
    email: 'Official Email Address',
    emailHint: 'e.g., name@gis.gov.gh',
    notice:
      'Your account will be checked before you can read reports. Until then you can use CivicLens like every citizen. You will never see who sent an anonymous report.',
    confirmation: 'a serving officer of the Ghana Immigration Service',
    button: 'Register as Immigration Officer',
  },
  local_assembly: {
    title: 'Local Assembly Registration',
    intro: 'Register to receive and respond to issues in your district',
    section: 'Your Role',
    sectionHint: 'Select your role and the assembly you work for',
    email: 'Official Email',
    emailHint: 'e.g., name@assembly.gov.gh',
    notice:
      'Your account will be reviewed and verified within 24–48 hours. Once verified, you will see all issues reported in your district.',
    confirmation: null,
    button: 'Register as Assembly Official',
  },
}
