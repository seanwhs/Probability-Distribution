import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scroll to top on every route change (readers start at the top). */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}
