import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// React Router keeps the old scroll position. This sends the page back to the top on every new route.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
