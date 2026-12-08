import {
  Pagination as TodaePagination,
  paginationRange,
  type PaginationRootProps,
} from "@tounsoo/todae";
import { useGiwa } from "../providers/GiwaProvider";

export type PaginationProps = Omit<PaginationRootProps, "children"> & {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblings?: number;
  boundaries?: number;
  previousLabel?: string;
  nextLabel?: string;
  children?: never;
};

export function Pagination({
  page,
  totalPages,
  onPageChange,
  siblings,
  boundaries,
  previousLabel,
  nextLabel,
  className,
  children: _children,
  ...rest
}: PaginationProps) {
  const { strings } = useGiwa();

  if (!Number.isFinite(totalPages) || totalPages < 1) {
    return null;
  }

  const total = Math.trunc(totalPages);
  const safePage = Number.isFinite(page) ? Math.trunc(page) : 1;
  const currentPage = Math.min(Math.max(1, safePage), total);
  const items = paginationRange({
    page: currentPage,
    count: total,
    siblings,
    boundaries,
  });

  function goTo(target: number) {
    if (target < 1 || target > total || target === currentPage) {
      return;
    }
    onPageChange(target);
  }

  const rootClassName = ["giwa-pagination", className].filter(Boolean).join(" ");

  return (
    <TodaePagination.Root className={rootClassName} {...rest}>
      <TodaePagination.Item>
        <button
          type="button"
          aria-disabled={currentPage <= 1 ? "true" : undefined}
          onClick={() => goTo(currentPage - 1)}
        >
          {previousLabel ?? strings.previousPage}
        </button>
      </TodaePagination.Item>

      {items.map((entry) =>
        typeof entry === "number" ? (
          <TodaePagination.Item key={entry}>
            <button
              type="button"
              aria-current={entry === currentPage ? "page" : undefined}
              onClick={() => goTo(entry)}
            >
              {entry}
            </button>
          </TodaePagination.Item>
        ) : (
          <TodaePagination.Ellipsis key={entry} />
        ),
      )}

      <TodaePagination.Item>
        <button
          type="button"
          aria-disabled={currentPage >= total ? "true" : undefined}
          onClick={() => goTo(currentPage + 1)}
        >
          {nextLabel ?? strings.nextPage}
        </button>
      </TodaePagination.Item>
    </TodaePagination.Root>
  );
}
