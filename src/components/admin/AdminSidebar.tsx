"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview", adminOnly: true },
  { href: "/admin/invites", label: "Invites", adminOnly: true },
  { href: "/admin/check-in", label: "Check-in", adminOnly: false },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<"admin" | "usher" | null>(null);

  useEffect(() => {
    let cancel = false;
    fetch("/api/admin/me")
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { role?: "admin" | "usher" };
        if (!cancel) setRole(data.role ?? "admin");
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, []);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const links = LINKS.filter((link) => role !== "usher" || !link.adminOnly);

  return (
    <aside className="su-side glass">
      <p className="su-eyebrow">Sheriff &amp; Umu</p>
      <nav aria-label="Admin">
        {links.map((link) => {
          const current = pathname === link.href;
          return (
            <Link key={link.href} href={link.href} aria-current={current ? "page" : undefined}>
              {link.label}
            </Link>
          );
        })}
        <Link href="/">View invitation</Link>
        <button type="button" className="su-nav" onClick={logout}>
          Log out
        </button>
      </nav>
    </aside>
  );
}
