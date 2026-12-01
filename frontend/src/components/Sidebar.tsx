import { NavLink } from "react-router-dom";
import { Award, BookOpen, ChartColumn, GraduationCap, House, Map, Target, Trophy, User } from "lucide-react";
import { features } from "../config";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: House, optional: false },
  { to: "/courses", label: "Courses", icon: GraduationCap, optional: false },
  { to: "/learning-path", label: "Learning path", icon: Map, optional: false },
  { to: "/practice", label: "Practice", icon: BookOpen, optional: false },
  { to: "/performance", label: "Performance", icon: ChartColumn, optional: false },
  { to: "/things-to-work-on", label: "Things to work on", icon: Target, optional: false },
  { to: "/quests", label: "Quests", icon: Award, optional: true },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy, optional: true },
  { to: "/profile", label: "Profile", icon: User, optional: false },
];

export default function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Main menu">
      <p className="sidebar-label">MENU</p>
      {links
        .filter((link) => !link.optional || features.gamification)
        .map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
    </nav>
  );
}
