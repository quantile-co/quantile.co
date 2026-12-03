import Link from "next/link";

function pageNumbers(page: number, total: number): number[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (page <= 4) return [1, 2, 3, 4, 5, total];
  if (page >= total - 3)
    return [1, total - 4, total - 3, total - 2, total - 1, total];
  return [1, page - 1, page, page + 1, total];
}

const control =
  "inline-flex size-[2.375rem] items-center justify-center rounded-xs text-sm font-medium text-(--site-text-secondary) [&:any-link:hover]:text-(--site-text-primary) aria-[current=page]:font-bold aria-[current=page]:text-(--site-text-primary) forced-colors:aria-[current=page]:outline";

export function PaginationControls({
  page,
  total,
  pathname,
  query,
  anchor,
  label = "Pagination",
}: {
  page: number;
  total: number;
  pathname: string;
  query?: Record<string, string>;
  anchor?: string;
  label?: string;
}) {
  if (total <= 1) return null;

  function href(target: number) {
    const params = new URLSearchParams(query);
    if (target > 1) params.set("page", String(target));
    else params.delete("page");
    return `${pathname}${params.size ? `?${params}` : ""}${anchor !== undefined && anchor !== "" ? `#${encodeURIComponent(anchor)}` : ""}`;
  }

  function direction(target: number, label: string, arrow: string) {
    const icon = <span aria-hidden="true">{arrow}</span>;
    return target < 1 || target > total ? (
      <button
        type="button"
        disabled
        aria-label={label}
        className={`${control} opacity-50`}
      >
        {icon}
      </button>
    ) : (
      <Link href={href(target)} aria-label={label} className={control}>
        {icon}
      </Link>
    );
  }

  const numbers = pageNumbers(page, total);
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-center gap-2 py-8"
    >
      {direction(page - 1, "Previous page", "‹")}
      {numbers.map((number, index) => (
        <span key={number} className="contents">
          {index > 0 && number - numbers[index - 1] > 1 && (
            <span aria-hidden="true" className={control}>
              …
            </span>
          )}
          <Link
            href={href(number)}
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            className={control}
          >
            {number}
          </Link>
        </span>
      ))}
      {direction(page + 1, "Next page", "›")}
    </nav>
  );
}
