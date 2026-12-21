import { CircleCheck, CircleX, PartyPopper, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import type { ModuleDto, QuizResultDto } from '@civiclens/shared'
import { Button, ButtonLink } from '@/components/ui/Button'
import { QueryView } from '@/components/ui/Feedback'
import { Page } from '@/components/ui/Layout'
import { DetailSkeleton } from '@/components/ui/Skeleton'
import { Track } from '@/components/ui/Track'
import { useStepFocus } from '@/hooks/useStepFocus'
import { useModule, useSubmitQuiz } from './api'

function Lesson({ module: m, onQuiz }: { module: ModuleDto; onQuiz: () => void }) {
  const [index, setIndex] = useState(0)
  const heading = useStepFocus(index)
  const last = index === m.content.length - 1
  return (
    <div className="card p-5 sm:p-8">
      <Track steps={m.content.length} current={index} />
      <h2 ref={heading} tabIndex={-1} className="text-muted mt-5 text-small font-medium outline-none">
        Section {index + 1} of {m.content.length}
      </h2>
      <p key={index} className="animate-page my-6 min-h-40 max-w-prose text-[1.0625rem] leading-relaxed whitespace-pre-line">{m.content[index]}</p>
      <div className="flex justify-between gap-3">
        <Button variant="outline" aria-disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Previous
        </Button>
        <Button onClick={() => (last ? onQuiz() : setIndex(index + 1))}>{last ? 'Take Quiz' : 'Next'}</Button>
      </div>
    </div>
  )
}

function Quiz({ module: m, onResult }: { module: ModuleDto; onResult: (result: QuizResultDto) => void }) {
  const submit = useSubmitQuiz(m.id)
  const [answers, setAnswers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const heading = useStepFocus(index)
  const question = m.quiz[index]!
  const last = index === m.quiz.length - 1
  const chosen = answers[index]
  const next = () => (last ? submit.mutate(answers, { onSuccess: onResult }) : setIndex(index + 1))
  return (
    <div className="card p-5 sm:p-8">
      <Track steps={m.quiz.length} current={index} tone="bg-accent" />
      <p className="text-muted mt-5 text-small font-medium">
        Question {index + 1} of {m.quiz.length}
      </p>
      <h2 ref={heading} tabIndex={-1} id="question" className="my-4 text-section font-semibold outline-none">
        {question.question}
      </h2>
      <div role="radiogroup" aria-labelledby="question" className="space-y-3">
        {question.options.map((option, i) => (
          <label key={option} className={"border-line hover:border-control hover:bg-hover has-checked:border-primary has-checked:bg-primary-soft flex min-h-13 cursor-pointer items-center gap-3 rounded-control border px-4 py-3 transition-colors"}>
            <input type="radio" name={question.id} checked={chosen === i} onChange={() => setAnswers(m.quiz.map((_, q) => (q === index ? i : (answers[q] ?? -1))))} className="accent-primary size-4.5 shrink-0" />
            {option}
          </label>
        ))}
      </div>
      <div className="mt-6 flex justify-between gap-3">
        <Button variant="outline" aria-disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Previous
        </Button>
        <Button aria-disabled={chosen === undefined || chosen < 0} loading={submit.isPending} onClick={next}>
          {last ? 'Submit answers' : 'Next'}
        </Button>
      </div>
    </div>
  )
}

function Result({ result: r, onRepeat }: { result: QuizResultDto; onRepeat: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  return (
    <div className="card animate-rise p-5 text-center sm:p-8">
      <span className={`lens mx-auto my-8 grid size-18 place-items-center rounded-full ${r.passed ? 'bg-accent-soft text-accent-ink' : 'bg-primary-soft text-primary-ink'}`}>
        <PartyPopper className="size-8" strokeWidth={1.75} aria-hidden />
      </span>
      <h2 ref={heading} tabIndex={-1} className="mt-3 text-title font-bold outline-none">
        {r.passed ? 'Congratulations!' : 'Keep Learning!'}
      </h2>
      <p className="mt-1">
        You scored {r.correct} out of {r.total}
      </p>
      {r.pointsEarned > 0 && <p className="text-success-ink mt-2 font-semibold">+{r.pointsEarned} points earned!</p>}
      {r.newBadges.map((b) => (
        <p key={b.name} className="mt-1 font-semibold text-accent-ink">
          New badge: {b.name} (+{b.points})
        </p>
      ))}
      <ol className="mt-6 space-y-3 text-left">
        {r.review.map((q) => {
          const Icon = q.wasCorrect ? CircleCheck : CircleX
          return (
            <li key={q.question} className="bg-sunken flex gap-3 rounded-control p-4 text-small">
              <Icon className={`size-5 shrink-0 ${q.wasCorrect ? 'text-success' : 'text-danger'}`} role="img" aria-label={q.wasCorrect ? 'Correct' : 'Wrong'} />
              <div>
                <p className="font-medium">{q.question}</p>
                <p className="mt-1">Answer: {q.correctAnswer}</p>
                <p className="text-muted mt-1">{q.explanation}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="outline" icon={RotateCcw} onClick={onRepeat}>
          Try again
        </Button>
        <ButtonLink to="/civic?tab=learn">Continue</ButtonLink>
      </div>
    </div>
  )
}

function Module({ module: m }: { module: ModuleDto }) {
  const [step, setStep] = useState<'lesson' | 'quiz' | QuizResultDto>('lesson')
  if (step === 'lesson') return <Lesson module={m} onQuiz={() => setStep('quiz')} />
  if (step === 'quiz') return <Quiz module={m} onResult={setStep} />
  return <Result result={step} onRepeat={() => setStep('lesson')} />
}

export function ModulePage() {
  const { id = '' } = useParams()
  const query = useModule(id)
  return (
    <Page back width="narrow" title={query.data?.title ?? 'Civic Education'}>
      <QueryView query={query} skeleton={<DetailSkeleton />}>{(m) => <Module key={m.id} module={m} />}</QueryView>
    </Page>
  )
}
