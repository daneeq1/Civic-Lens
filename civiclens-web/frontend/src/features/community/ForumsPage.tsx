import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, MessageCircle, MessagesSquare, Pin, Plus, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { FORUM_CATEGORIES, createTopicSchema, timeAgo, type TopicDto } from '@civiclens/shared'
import { Avatar } from '@/components/Avatar'
import { Button } from '@/components/ui/Button'
import { EmptyState, QueryView } from '@/components/ui/Feedback'
import { SelectField, TextArea, TextField } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { Badge } from '@/components/ui/Badge'
import { Page, Pagination, Tabs } from '@/components/ui/Layout'
import { Modal } from '@/components/ui/Modal'
import { SearchField } from '@/components/ui/SearchField'
import { showErrors } from '@/hooks/formErrors'
import { useFilters } from '@/hooks/useFilters'
import { toast } from '@/store/toasts'
import { useCreateTopic, useTopics } from './api'

const FILTERS = [
  { value: '', label: 'All Topics' },
  { value: 'district', label: 'My District' },
  { value: 'following', label: 'Following' },
]

function TopicCard({ topic }: { topic: TopicDto }) {
  const counts = [
    { icon: ThumbsUp, value: topic.likes, label: 'likes' },
    { icon: MessageCircle, value: topic.replies, label: 'replies' },
    { icon: Eye, value: topic.views, label: 'views' },
  ]
  return (
    <article className="card lift relative p-5">
      <div className="flex items-center gap-3">
        <Avatar name={topic.authorName} verified={topic.authorVerified} />
        <div className="min-w-0 flex-1 text-small">
          <p className="truncate font-medium">{topic.authorName}</p>
          <p className="text-muted truncate text-caption">{[topic.district, timeAgo(topic.createdAt)].filter(Boolean).join(' · ')}</p>
        </div>
        {topic.isPinned && (
          <Badge tone="accent" icon={Pin}>
            Pinned
          </Badge>
        )}
        <Badge>{topic.category}</Badge>
      </div>
      <h2 className="mt-3 text-card font-semibold break-words">
        <Link to={`/forums/${topic.id}`} className="after:absolute after:inset-0 after:rounded-card">
          {topic.title}
        </Link>
      </h2>
      <p className="text-muted mt-1 line-clamp-2 text-small break-words">{topic.body}</p>
      {topic.tags.length > 0 && <p className="text-primary-ink mt-2 text-caption font-medium">{topic.tags.map((t) => `#${t}`).join(' ')}</p>}
      <ul className="text-muted mt-4 flex gap-5 text-small tabular-nums">
        {counts.map(({ icon: Icon, value, label }) => (
          <li key={label} className="flex items-center gap-1.5">
            <Icon className="size-4" aria-hidden />
            {value}
            <span className="sr-only"> {label}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

function NewTopic({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const create = useCreateTopic()
  const [tags, setTags] = useState('')
  const form = useForm({ resolver: zodResolver(createTopicSchema), defaultValues: { title: '', category: 'General', body: '', tags: [] } })
  const { errors } = form.formState
  const submit = form.handleSubmit((data) =>
    create.mutate(data, {
      onSuccess: (topic) => {
        toast.success('Topic created successfully!')
        void navigate(`/forums/${topic.id}`)
      },
      onError: (error) => showErrors(error, form.setError),
    }),
  )
  return (
    <Modal title="Start a Discussion" onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} noValidate className="space-y-4">
        <TextField data-autofocus label="Topic Title" placeholder="What would you like to discuss?" maxLength={150} error={errors.title?.message} {...form.register('title')} />
        <SelectField label="Category" error={errors.category?.message} {...form.register('category')}>
          {FORUM_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>
        <TextArea label="Your Message" placeholder="Share your thoughts or ask a question..." rows={5} maxLength={5000} error={errors.body?.message} {...form.register('body')} />
        <TextField
          label="Tags (optional)"
          placeholder="waste, street-lights"
          hint="Up to five, separated by commas"
          value={tags}
          error={errors.tags?.message ?? errors.tags?.find?.((t) => t?.message)?.message}
          onChange={(e) => {
            setTags(e.target.value)
            form.setValue('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean), { shouldValidate: form.formState.isSubmitted })
          }}
        />
        <FormError message={errors.root?.message} />
        <Button type="submit" loading={create.isPending} className="w-full">
          Post Topic
        </Button>
      </form>
    </Modal>
  )
}

export function ForumsPage() {
  const filters = useFilters()
  const [creating, setCreating] = useState(false)
  const [filter, q, category] = [filters.get('filter'), filters.get('q'), filters.get('category')]
  const topics = useTopics({ filter: filter || 'all', q, category, page: filters.page })
  return (
    <Page
      title="Community Forums"
      subtitle="Ask, discuss and find others who care about the same things."
      actions={
        <Button size="sm" icon={Plus} onClick={() => setCreating(true)}>
          New Topic
        </Button>
      }
    >
      <Tabs label="Topics" tabs={FILTERS} value={filter} onChange={(v) => filters.update({ filter: v })} />
      <div className="mb-5 grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_12rem]">
        <SearchField label="Search topics" placeholder="Search topics" value={q} onSearch={(v) => filters.update({ q: v })} />
        <SelectField label="Category" value={category} onChange={(e) => filters.update({ category: e.target.value })}>
          <option value="">All categories</option>
          {FORUM_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>
      </div>
      <QueryView query={topics}>
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={MessagesSquare} title="No Topics Yet" message={filter || q || category ? 'No topic matches this selection.' : 'Be the first to start a discussion!'} />
          ) : (
            <>
              <ul className="space-y-4">
                {items.map((t) => (
                  <li key={t.id}>
                    <TopicCard topic={t} />
                  </li>
                ))}
              </ul>
              <Pagination meta={meta} onPage={(p) => filters.update({ page: String(p) })} />
            </>
          )
        }
      </QueryView>
      {creating && <NewTopic onClose={() => setCreating(false)} />}
    </Page>
  )
}
