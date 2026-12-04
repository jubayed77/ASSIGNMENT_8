
import type { Metadata } from "next";

export type AppRoute =
    | "/"
    | "/add-Books"
    | "/all-books"
    | "/all-books/[id]"
    | "/login"
    | "/my-books"
    | "/my-borrows"
    | "/profile"
    | "/signup";

export type AppRouteHandlerRoute =
    | "/api/auth/[...all]"
    | "/api/books"
    | "/api/books/[id]"
    | "/api/profile/rename";

export type SearchParams = Record<string, string | string[] | undefined>;

export type AppRouteParams = {
    "/": Record<string, never>;
    "/add-Books": Record<string, never>;
    "/all-books": Record<string, never>;
    "/all-books/[id]": { id: string };
    "/api/auth/[...all]": { all: string[] };
    "/api/books": Record<string, never>;
    "/api/books/[id]": { id: string };
    "/api/profile/rename": Record<string, never>;
    "/login": Record<string, never>;
    "/my-books": Record<string, never>;
    "/my-borrows": Record<string, never>;
    "/profile": Record<string, never>;
    "/signup": Record<string, never>;
};

export type BookDetailsRouteParams = AppRouteParams["/all-books/[id]"];

export type AuthRouteParams = AppRouteParams["/api/auth/[...all]"];

export type { LayoutProps, PageProps, RouteContext };

export type NextPageProps<Route extends AppRoute> = PageProps<Route>;
export type NextLayoutProps<Route extends "/"> = LayoutProps<Route>;
export type NextRouteContext<Route extends AppRouteHandlerRoute> =
    RouteContext<Route>;

export type RootLayoutProps = LayoutProps<"/">;

export type HomePageProps = PageProps<"/">;

export type AddBooksPageProps = PageProps<"/add-Books">;

export type AllBooksPageProps = PageProps<"/all-books">;

export type BookDetailsPageProps = PageProps<"/all-books/[id]">;

export type LoginPageProps = PageProps<"/login">;

export type MyBooksPageProps = PageProps<"/my-books">;

export type MyBorrowsPageProps = PageProps<"/my-borrows">;

export type ProfilePageProps = PageProps<"/profile">;

export type SignupPageProps = PageProps<"/signup">;

export type AuthRouteContext = RouteContext<AppRouteHandlerRoute>;

export type AppMetadata = Metadata;
