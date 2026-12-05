import { authClient } from "@/lib/auth-client";

export type BookInput = {
  title: string;
  author: string;
  category: string;
  description: string;
  image: string;
  availableCopies: number;
  totalCopies: number;
  isShared: boolean;
};

export type Book = BookInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
  canBorrow: boolean;
  ownerName?: string | null;
  ownerEmail?: string | null;
  ownerImage?: string | null;
};

export async function uploadBookImage(
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error("Only JPEG, PNG or WebP images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("The image must be smaller than 5 MB.");
  }

  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Your session could not be verified. Please sign in again.");
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/uploads/image");
    request.setRequestHeader("Authorization", `Bearer ${data.token}`);
    request.setRequestHeader("Content-Type", "application/json");
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        try {
          const result = JSON.parse(request.responseText) as { url?: string };
          if (result.url) {
            resolve(result.url);
            return;
          }
        } catch {
          // Fall through to the upload error below.
        }
      }
      try {
        const result = JSON.parse(request.responseText) as { message?: string };
        reject(new Error(result.message || "The image could not be uploaded."));
      } catch {
        reject(new Error("The image could not be uploaded."));
      }
    };
    request.onerror = () => reject(new Error("The image upload network request failed."));
    request.send(JSON.stringify({ data: dataUrl }));
  });
}

async function requestBooks(path: string, init?: RequestInit) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Your session could not be verified. Please sign in again.");
  }

  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (init?.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api/books${path}`, {
    ...init,
    headers,
  });
  if (!response.ok) {
    const result = (await response.json()) as { message?: string };
    throw new Error(result.message || "The book request could not be completed.");
  }
  return response;
}

export async function getBooks(): Promise<Book[]> {
  const response = await requestBooks("");
  const result = (await response.json()) as { books?: Book[] };
  if (!Array.isArray(result.books)) {
    throw new Error("The BookNook API returned an invalid book list.");
  }
  return result.books;
}

export async function getCatalogBooks(): Promise<Book[]> {
  const response = await requestBooks("/catalog");
  const result = (await response.json()) as { books?: Book[] };
  if (!Array.isArray(result.books)) {
    throw new Error("The BookNook API returned an invalid catalog.");
  }
  return result.books;
}

export async function getPublicBooks(): Promise<Book[]> {
  const response = await fetch("/api/books");
  if (!response.ok) {
    const result = (await response.json()) as { message?: string };
    throw new Error(result.message || "The book catalog could not be loaded.");
  }
  const result = (await response.json()) as { books?: Book[] };
  if (!Array.isArray(result.books)) {
    throw new Error("The BookNook API returned an invalid book list.");
  }
  return result.books;
}

export async function getLatestBooks(): Promise<Book[]> {
  const response = await fetch("/api/books?latest=1&limit=6");
  if (!response.ok) {
    throw new Error("The latest books could not be loaded.");
  }
  const result = (await response.json()) as { books?: Book[] };
  if (!Array.isArray(result.books)) {
    throw new Error("The BookNook API returned an invalid book list.");
  }
  return result.books;
}

export async function getCatalogBook(id: string): Promise<Book> {
  const response = await requestBooks(`/catalog/${encodeURIComponent(id)}`);
  const result = (await response.json()) as { book?: Book };
  if (!result.book?.id) {
    throw new Error("The BookNook API returned an invalid book.");
  }
  return result.book;
}

export async function createBook(input: BookInput): Promise<Book> {
  const response = await requestBooks("", {
    method: "POST",
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as { book?: Book };
  if (!result.book?.id) {
    throw new Error("The BookNook API returned an invalid book.");
  }
  return result.book;
}

export async function updateBook(id: string, input: BookInput): Promise<Book> {
  const response = await requestBooks(`/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as { book?: Book };
  if (!result.book?.id) {
    throw new Error("The BookNook API returned an invalid book.");
  }
  return result.book;
}

export async function removeBook(id: string): Promise<void> {
  await requestBooks(`/${encodeURIComponent(id)}`, { method: "DELETE" });
}
