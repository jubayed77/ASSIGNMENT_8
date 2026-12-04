

export type BookNumber = number | string;

export type BookCategory = string;

export type Book = {

    _id?: string;

    id?: string;
    title?: string;
    author?: string;
    category?: BookCategory;
    genre?: BookCategory;

    imageUrl?: string;

    image?: string;
    description?: string;

    copies?: BookNumber;

    borrowed?: BookNumber;

    copiesLeft?: BookNumber;

    leftCopies?: BookNumber;
    price?: BookNumber;
    year?: BookNumber;

    userName?: string;

    name?: string;

    userEmail?: string;

    email?: string;

    username?: string;

    added_by?: string;

    added_email?: string;

    addedAt?: string;

    borrowCount?: number;
};

export type BookId = string;

export type BookFilter =
    | "All"
    | "Fiction"
    | "Science Fiction"
    | "Science"
    | "History"
    | "Kids"
    | "Self-help"
    | "Others";

export type BorrowRecord = {
    _id?: string;
    id?: string;

    bookId?: string;

    bookTitle?: string;

    userEmail?: string;

    returned?: boolean;

    borrowedAt?: string;

    userName?: string;
};

export type BorrowRow = {
    borrowId: string;

    bookId: BookId;
    title: string;
    cover: string;
    borrowedAt: Date | null;
    dueAt: Date | null;
};

export type BorrowRowView = {
    borrowId: string;
    bookId: BookId;
    title: string;
    cover: string;
    borrowedAtLabel: string;
    dueAtLabel: string;
    overdue: boolean;
};

export type MyBorrowState = {
    key: string;
    record: BorrowRecord | null;
};

export type BookFetchState = {
    bookId: string;
    book: Book | null;
    failed: boolean;
};

export type BorrowRequest = {
    bookId: string;
    userEmail: string;
    userName?: string | null;
};

export type ReturnRequest = {
    borrowId: string;
};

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

export type LoanDays = number;
