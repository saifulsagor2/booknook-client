"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/container";
import { getBorrows, returnBook, type Borrow } from "@/lib/borrows";
import { toast } from "sonner";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export function MyBorrows() {
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [returningId, setReturningId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    getBorrows()
      .then((result) => {
        if (isMounted) {
          setBorrows(result);
        }
      })
      .catch((loadError: unknown) => {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Your borrowing history could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleReturn = async (borrow: Borrow) => {
    setReturningId(borrow.id);
    setError("");
    try {
      const returned = await returnBook(borrow.id);
      setBorrows((current) =>
        current.map((item) => (item.id === returned.id ? returned : item)),
      );
      toast.success("Book returned successfully.");
    } catch (returnError) {
      setError(
        returnError instanceof Error
          ? returnError.message
          : "The book could not be returned. Please try again.",
      );
      toast.error(
        returnError instanceof Error
          ? returnError.message
          : "The book could not be returned.",
      );
    } finally {
      setReturningId(null);
    }
  };

  return (
    <main className="flex-1 py-14 sm:py-20">
      <Container>
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand dark:text-emerald-300">
              Your reading history
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-brand-dark dark:text-foreground sm:text-4xl">
              My Borrows
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
              Keep track of books you have borrowed and return them when you are done.
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-brand transition hover:border-brand dark:text-emerald-300"
            href="/catalog"
          >
            Browse shared books
          </Link>
        </header>

        {error && (
          <p className="mt-6 rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#913f31]" role="alert">
            {error}
          </p>
        )}
        {isLoading ? (
          <p aria-live="polite" className="mt-10 text-muted-foreground">
            Loading your borrows...
          </p>
        ) : error && borrows.length === 0 ? null : borrows.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-line bg-white p-8 text-center sm:p-12">
            <h2 className="text-xl font-semibold text-brand-dark">
              No borrowed books yet
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Browse the shared catalog to find your next read.
            </p>
            <Link
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
              href="/catalog"
            >
              Explore the catalog
            </Link>
          </div>
        ) : (
          <div className="mt-10 overflow-x-auto rounded-3xl border border-line bg-white">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead className="border-b border-line bg-[#f8f7f2] text-xs uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-4">Book</th>
                  <th className="px-5 py-4">User email</th>
                  <th className="px-5 py-4">Borrow date</th>
                  <th className="px-5 py-4">Expected return</th>
                  <th className="px-5 py-4">Actual return</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {borrows.map((borrow) => (
                  <tr className="border-b border-line last:border-b-0" key={borrow.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {borrow.book.image ? (
                          <img
                            alt=""
                            className="h-16 w-12 rounded-lg object-cover"
                            src={borrow.book.image}
                          />
                        ) : (
                          <span className="grid h-16 w-12 place-items-center rounded-lg bg-[#f0f1e9] text-[10px] text-muted-foreground">
                            No cover
                          </span>
                        )}
                        <div>
                          <p className="font-semibold text-brand-dark">{borrow.book.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{borrow.book.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {borrow.borrowerEmail || "Signed-in reader"}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {formatDate(borrow.borrowedAt)}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {borrow.expectedReturnAt ? formatDate(borrow.expectedReturnAt) : "7 days"}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {borrow.returnedAt ? formatDate(borrow.returnedAt) : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#e9f2e9] px-3 py-1 text-xs font-semibold text-brand">
                        {borrow.status === "active" ? "Borrowed" : "Returned"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {borrow.status === "active" && (
                        <button
                          className="min-h-10 rounded-full border border-line px-4 py-2 text-sm font-semibold text-brand transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={returningId === borrow.id}
                          onClick={() => void handleReturn(borrow)}
                          type="button"
                        >
                          {returningId === borrow.id ? "Returning..." : "Return Book"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </main>
  );
}
