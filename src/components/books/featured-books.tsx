"use client";

import { useEffect, useState } from "react";
import { BookCard } from "@/components/books/book-card";
import { getLatestBooks, type Book } from "@/lib/books";

export function FeaturedBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getLatestBooks()
      .then((result) => {
        if (active) setBooks(result);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Latest books could not be loaded.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <p className="rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#913f31]" role="alert">
        {error}
      </p>
    );
  }
  if (books.length === 0) {
    return <p className="text-sm text-muted-foreground">Loading new arrivals...</p>;
  }
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {books.map((book) => (
        <BookCard
          author={book.author}
          category={book.category}
          image={book.image}
          id={book.id}
          key={book.id}
          title={book.title}
        />
      ))}
    </div>
  );
}
