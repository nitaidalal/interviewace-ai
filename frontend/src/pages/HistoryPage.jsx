import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  MdOutlineArrowForward,
  MdOutlineDescription,
  MdOutlineHistory,
  MdOutlineVideoCall,
} from "react-icons/md";
import { getActivities } from "../api/activityApi.js";
import Button from "../components/ui/Button.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import { parseApiError } from "../utils/errorParser.js";
import { ROUTES } from "../utils/constants.js";

const filters = [
  { value: "all", label: "All activity" },
  { value: "interview", label: "Interviews" },
  { value: "resume", label: "Resumes" },
];

const HistoryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = filters.some((filter) => filter.value === searchParams.get("type"))
    ? searchParams.get("type")
    : "all";
  const rawPage = searchParams.get("page");
  const page = /^[1-9]\d*$/.test(rawPage) && Number.isSafeInteger(Number(rawPage))
    ? Number(rawPage)
    : 1;
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    getActivities({ page, type, signal: controller.signal }) 
      .then((response) => {
        if (controller.signal.aborted) return;
        const data = response.data.data;
        // Recover gracefully if a bookmarked page no longer exists.
        if (page > Math.max(1, data.pagination.totalPages)) {
          setSearchParams({ type, page: String(Math.max(1, data.pagination.totalPages)) }, { replace: true });
          return;
        }
        setResult(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(parseApiError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page, type, refresh, setSearchParams]);

  const changePage = (nextPage) => setSearchParams({ type, page: String(nextPage) });
  const pagination = result?.pagination;

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6 text-text-primary">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <MdOutlineHistory className="text-primary" aria-hidden="true" />
            History
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Revisit your completed interviews and resume analyses in one place.
          </p>
        </div>
        <Button variant="secondary" size="sm" disabled={loading} onClick={() => setRefresh((value) => value + 1)}>
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter history">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={type === filter.value}
            onClick={() => setSearchParams({ type: filter.value })}
            className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              type === filter.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-surface text-text-secondary hover:bg-surface-hover"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface" aria-label="Activity history" aria-busy={loading}>
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 className="font-semibold">{filters.find((filter) => filter.value === type).label}</h2>
          {!loading && !error && pagination && (
            <span className="text-xs text-text-muted">{pagination.totalItems} record{pagination.totalItems === 1 ? "" : "s"}</span>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3" role="status">
            <Spinner /> <span className="text-sm text-text-secondary">Loading history...</span>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
            <p className="font-medium">Unable to load your history</p>
            <p className="text-sm text-text-secondary">{error}</p>
            <Button variant="secondary" onClick={() => setRefresh((value) => value + 1)}>Try again</Button>
          </div>
        ) : !result?.items.length ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <MdOutlineHistory size={36} className="text-text-muted" aria-hidden="true" />
            <h3 className="font-semibold">{type === "interview" ? "No completed interviews yet" : type === "resume" ? "No resume analyses yet" : "No activity yet"}</h3>
            <p className="max-w-sm text-sm text-text-secondary">Complete an interview or analyze a resume to save a report here.</p>
            <div className="mt-2 flex flex-wrap justify-center gap-4 text-sm font-medium text-primary">
              {type !== "resume" && <Link className="underline underline-offset-4" to={ROUTES.INTERVIEW}>Start an interview</Link>}
              {type !== "interview" && <Link className="underline underline-offset-4" to={ROUTES.ATS}>Analyze a resume</Link>}
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {result.items.map((item) => {
              const isResume = item.type === "resume";
              const href = isResume
                ? `${ROUTES.ATS}?analysis=${encodeURIComponent(item.referenceId)}`
                : item.type === "interview"
                  ? `${ROUTES.INTERVIEW}/${encodeURIComponent(item.referenceId)}/result`
                  : null;
              const Icon = isResume ? MdOutlineDescription : item.type === "interview" ? MdOutlineVideoCall : MdOutlineHistory;
              const content = (
                <>
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${isResume ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-sm font-semibold">{item.title}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                      <span>{isResume ? "Resume analysis" : item.type === "interview" ? "Mock interview" : "Programming"}</span>
                      <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</time>
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-bold tabular-nums text-primary">{Number.isFinite(item.score) ? `${item.score}/100` : "—"}</span>
                    <span className="text-xs text-text-muted">Score</span>
                  </span>
                  {href && <MdOutlineArrowForward className="hidden shrink-0 text-text-muted sm:block" aria-hidden="true" />}
                </>
              );
              
              return (
                <li key={item.id}>
                  {href ? (
                    <Link to={href} className="flex items-center gap-3 p-4 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:gap-4 sm:p-5" aria-label={`View ${item.title}`}>
                      {content}
                    </Link>
                  ) : <div className="flex items-center gap-3 p-4 sm:p-5">{content}</div>}
                </li>
              );
            })}
          </ul>
        )}

        {!loading && !error && pagination?.totalItems > 0 && (
          <nav aria-label="History pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4">
            <Button size="sm" variant="secondary" disabled={!pagination.hasPreviousPage} onClick={() => changePage(page - 1)}>Previous</Button>
            <span className="text-xs text-text-secondary" aria-live="polite">Page {pagination.page} of {pagination.totalPages}</span>
            <Button size="sm" variant="secondary" disabled={!pagination.hasNextPage} onClick={() => changePage(page + 1)}>Next</Button>
          </nav>
        )}
      </section>
    </div>
  );
};

export default HistoryPage;
