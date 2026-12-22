import { Route, Routes } from "react-router-dom";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HomePage } from "@/pages/home";
import { BooksIndexPage } from "@/pages/books-index";
import { BookReaderPage } from "@/pages/book-reader";
import { TutorialsIndexPage } from "@/pages/tutorials-index";
import { TutorialReaderPage } from "@/pages/tutorial-reader";
import { GamePage } from "@/pages/game";
import { LibraryPage } from "@/pages/library";
import { AboutPage } from "@/pages/about";
import { NotFoundPage } from "@/pages/not-found";
import { ScrollToTop } from "@/components/scroll-to-top";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <ScrollToTop />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BooksIndexPage />} />
          <Route path="/books/:bookId" element={<BooksIndexPage />} />
          <Route path="/books/:bookId/:sectionId" element={<BookReaderPage />} />
          <Route path="/tutorials" element={<TutorialsIndexPage />} />
          <Route path="/tutorials/:tutorialId" element={<TutorialReaderPage />} />
          <Route path="/game" element={<GamePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}
