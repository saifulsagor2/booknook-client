import Link from "next/link";

type BookCardProps = {
  title: string;
  author: string;
  category: string;
  id: string;
  image?: string;
};

export function BookCard({
  title,
  author,
  category,
  id,
  image,
}: BookCardProps) {
  return (
    <article className="group">
      {image ? (
        <img
          alt={`Cover of ${title}`}
          className="aspect-[4/4.7] w-full rounded-2xl object-cover"
          src={image}
        />
      ) : (
        <div
          aria-label={`No cover image for ${title}`}
          className="grid aspect-[4/4.7] w-full place-items-center rounded-2xl bg-[#e9eee5] text-sm text-muted-foreground dark:text-[#53615a]"
          role="img"
        >
          No cover image
        </div>
      )}
      <div className="flex items-start justify-between gap-3 pt-4">
        <div>
          <h3 className="font-semibold tracking-[-0.02em] text-brand-dark dark:text-foreground">
            {title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{author}</p>
        </div>
        <Link
          className="mt-4 inline-flex min-h-10 items-center rounded-full border border-line px-4 py-2 text-sm font-semibold text-brand transition hover:border-brand"
          href={`/books/${encodeURIComponent(id)}`}
        >
          View Details
        </Link>
        <span className="mt-0.5 shrink-0 rounded-full bg-[#e9eee5] px-3 py-1 text-[11px] font-medium text-brand">
          {category}
        </span>
      </div>
    </article>
  );
}
