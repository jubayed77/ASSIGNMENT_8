/**
 * Domain types for the book library.
 *
 * The app reads books from an external API (`NEXT_PUBLIC_SERVER_URI`) whose
 * payloads are loosely shaped, so every field is optional and numbers may
 * arrive either as `number` or numeric `string`. These types replace the
 * `Book` / `BorrowRecord` / `BorrowRow` shapes previously duplicated across
 * `src/app` and `src/components`.
 */

/** A number the API may return as `number`, numeric `string`, or omit. */
export type BookNumber = number | string;

/** Book category / genre label (e.g. "Fiction", "Science", "History"). */
export type BookCategory = string;

/** A book record as returned by the API. */
export type Book = {
    /** Mongo id. */
    _id?: string;
    /** Alternate id. */
    id?: string;
    title?: string;
    author?: string;
    category?: BookCategory;
    genre?: BookCategory;
    /** Cover image URL. */
    imageUrl?: string;
    /** Alternate cover image URL. */
    image?: string;
    description?: string;
    /** Total copies. */
    copies?: BookNumber;
    /** Copies currently borrowed. */
    borrowed?: BookNumber;
    /** Copies still available (when the API computes it). */
    copiesLeft?: BookNumber;
    /** Copy count as sent by the `my-books` endpoint. */
    leftCopies?: BookNumber;
    price?: BookNumber;
    year?: BookNumber;
    /** Display name of whoever added the book. */
    userName?: string;
    /** Display name of whoever added the book (alias of `userName`). */
    name?: string;
    /** Email of whoever added the book. */
    userEmail?: string;
    /** Email of whoever added the book (alias of `userEmail`). */
    email?: string;
    /** Username of whoever added the book. */
    username?: string;
    /** Alternate "added by" field (display name in `allBook`). */
    added_by?: string;
    /** Email of whoever added the book (`allBook` field). */
    added_email?: string;
    /** ISO timestamp of when the book was added (books added in-app). */
    addedAt?: string;
    /** Times this book has been borrowed (used by `popular-books`). */
    borrowCount?: number;
};

/** Stable id for a book, matching how the pages key links. */
export type BookId = string;

/** Filter pills on `/all-books`. */
export type BookFilter =
    | "All"
    | "Fiction"
    | "Science"
    | "History"
    | "Kids"
    | "Others";

/** A borrow record as returned by `my-borrows`. */
export type BorrowRecord = {
    _id?: string;
    id?: string;
    /** Book this loan refers to. */
    bookId?: string;
    /** Snapshot title stored on the loan. */
    bookTitle?: string;
    /** Borrower email. */
    userEmail?: string;
    /** Whether the book has been returned. */
    returned?: boolean;
    /** ISO timestamp of when the book was borrowed. */
    borrowedAt?: string;
    /** Borrower display name. */
    userName?: string;
};

/** A row rendered on `/my-borrows`. */
export type BorrowRow = {
    borrowId: string;
    /** Book this loan refers to, used to link the row to its details page. */
    bookId: BookId;
    title: string;
    cover: string;
    borrowedAt: Date | null;
    dueAt: Date | null;
};

/** `my-borrows` + a held loan key, as tracked on `/all-books/[id]`. */
export type MyBorrowState = {
    key: string;
    record: BorrowRecord | null;
};

/** Fetch state for the book-details page. */
export type BookFetchState = {
    bookId: string;
    book: Book | null;
    failed: boolean;
};

/** Borrow request body sent to `borrow-book`. */
export type BorrowRequest = {
    bookId: string;
    userEmail: string;
    userName?: string | null;
};

/** Return request body sent to `return-book`. */
export type ReturnRequest = {
    borrowId: string;
};

/** `add-book` payload (multipart form fields, flattened to strings). */
export type AddBookPayload = {
    title: string;
    author: string;
    category: string;
    copies: string;
    imageUrl: string;
    description?: string;
    userName?: string;
    userEmail?: string;
    name?: string;
    username?: string;
    email?: string;
    [key: string]: string | undefined;
};

/** Number of days a borrowed book is due (`LOAN_DAYS` on `/my-borrows`). */
export type LoanDays = number;
