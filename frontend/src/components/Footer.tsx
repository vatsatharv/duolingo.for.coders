import { appName, tagline } from "../config";

export default function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} {appName}</span>
      <span>{tagline}</span>
    </footer>
  );
}
