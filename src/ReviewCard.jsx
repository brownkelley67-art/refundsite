export default function ReviewCard({ review }) {
  return (
    <article className="flex min-h-[260px] flex-col border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 text-xs text-muted">
        <span className="font-semibold text-brand">Verified review</span>
        <span>{review.date}</span>
      </div>
      <blockquote className="mt-4 flex-1 text-sm leading-6 text-ink">“{review.quote}”</blockquote>
      <div className="mt-5 border-t border-line pt-3">
        <p className="font-semibold text-ink">{review.name} <span className="font-normal text-muted">· {review.location}</span></p>
        <p className="mt-1 text-xs text-muted">{review.category}</p>
        <p className="mt-1 text-xs font-semibold text-brand">{review.outcome}</p>
      </div>
    </article>
  )
}
