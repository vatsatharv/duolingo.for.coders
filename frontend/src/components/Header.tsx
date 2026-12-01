import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, LogOut, User } from "lucide-react";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "../auth";
import { notifications } from "../data";
import { useStored } from "../hooks";
import { Theme } from "../types";

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
}

export default function Header({ theme, onToggleTheme }: Props) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useStored<string[]>("redcap-read-notifs", []);
  const wrap = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const unread = notifications.filter((n) => !read.includes(n.id)).length;

  // Close the popover with Esc or a click outside it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!open) setRead(notifications.map((n) => n.id));
    setOpen(!open);
  }

  function signOut() {
    logout();
    navigate("/");
  }

  return (
    <header className="header">
      <Brand to="/dashboard" />

      <div className="header-actions">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <div className="popover-wrap" ref={wrap}>
          <button className="icon-btn" onClick={toggle} aria-label={unread > 0 ? `Notifications, ${unread} new` : "Notifications"} aria-expanded={open}>
            <Bell size={20} />
            {unread > 0 && !open && <span className="dot" aria-hidden="true" />}
          </button>
          {open && (
            <div className="popover">
              <strong>Notifications</strong>
              {notifications.length === 0 && <p>You are all caught up.</p>}
              {notifications.map((n) => <p key={n.id}>{n.text}</p>)}
            </div>
          )}
        </div>
        <Link to="/profile" className="avatar" aria-label="Profile"><User size={20} /></Link>
        <button className="icon-btn" onClick={signOut} aria-label="Sign out"><LogOut size={20} /></button>
      </div>
    </header>
  );
}
