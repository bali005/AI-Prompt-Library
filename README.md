<<<<<<< HEAD
# AI-Prompt-Library
A full-stack React + TypeScript web application for creating, organizing, searching, and managing reusable AI prompts with CRUD operations, categories, favorites, pinning, drag-and-drop reordering, import/export, dark mode, LocalStorage persistence, and backend API integration.
=======
# AI Prompt Library

A React + TypeScript app for creating, organizing, searching, and reusing AI prompts. Styled as a
library index-card catalog: each prompt is a "card" with a category tab, a ledger-style dashboard,
and folder-tab navigation in the sidebar.

## Features

- **Dashboard** — total prompts, favorites, categories in use, prompts added this week
- **Prompt cards** — create, edit, delete (with confirmation), duplicate, favorite, pin to top,
  copy to clipboard, and drag-and-drop reordering
- **Search & filter** — search by title/content, filter by category, favorites-only toggle,
  sort by newest / oldest / A→Z / Z→A
- **Categories** — the 10 fixed categories from the brief (Coding, Marketing, Content Writing,
  Email, Resume, SQL, Design, Social Media, Productivity, Others)
- **Import / export** — export the library as JSON, import a JSON file with validation and
  per-item error reporting
- **Dark / light mode** — toggle persists across reloads
- **Persistence** — all prompts and the theme choice are stored in `localStorage`
- **Keyboard shortcuts** — `N` opens the new-prompt form, `/` focuses search, `Esc` closes any
  open dialog
- **Performance** — filtering/sorting is memoized (`useMemo`), search input is debounced

State is managed with React's **Context API** (`PromptContext`, `ThemeContext`, `ToastContext`) —
no external state library required.

> **Note on the backend requirement:** this build focuses on the frontend, using `localStorage`
> as the persistence layer per the assessment's Storage requirement. The optional Backend &
> Database (Node/Express + MongoDB/PostgreSQL/Firebase) CRUD API described in the brief is not
> included here. To add it: stand up REST endpoints for `GET/POST/PUT/DELETE /api/prompts`, then
> swap the calls inside `src/context/PromptContext.tsx` from `useLocalStorage` to `fetch` calls
> against those endpoints (the rest of the app — components, filtering, forms — would not need to
> change, since they only depend on the context's public interface).

## Getting started

Requires Node.js 18+.

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### Build for production

```bash
npm run build
npm run preview   # preview the production build locally
```

## Project structure

```
src/
  components/
    layout/        Sidebar, Navbar
    dashboard/      DashboardStats
    prompts/        PromptCard, PromptGrid, PromptModal, PromptDetailsModal, EmptyState
    search/         SearchBar, SortDropdown
    common/         ToastStack, ConfirmDialog, ThemeToggle, ImportExportControls
  context/          PromptContext, ThemeContext, ToastContext
  hooks/            useLocalStorage, useDebounce, useKeyboardShortcut
  utils/            importExport (JSON import/export + validation), sampleData
  types/            shared TypeScript types
```

## Deploying

This is a static Vite app, so it deploys to Vercel or Netlify with zero configuration:

**Vercel**
1. Push this repo to GitHub.
2. Import the repo at vercel.com → framework preset "Vite" is auto-detected.
3. Build command: `npm run build`, output directory: `dist`.

**Netlify**
1. Push this repo to GitHub.
2. New site from Git → build command `npm run build`, publish directory `dist`.

## Sample data

The library seeds itself with four example prompts on first load so the UI isn't empty. Delete
them or import your own via **Import** in the top bar — your data then persists in
`localStorage` from that point on.
>>>>>>> origin/master
