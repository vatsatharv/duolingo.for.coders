import { Link } from "react-router-dom";
import { CodeXml } from "lucide-react";
import { appName, tagline } from "../config";

export default function Brand({ to }: { to: string }) {
  return (
    <Link to={to} className="brand">
      <span className="logo"><CodeXml size={24} /></span>
      <span>
        <span className="brand-name">{appName}</span>
        <span className="brand-tagline">{tagline}</span>
      </span>
    </Link>
  );
}
