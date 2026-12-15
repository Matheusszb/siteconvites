"use client";
import Brand from "../Brand";
import { logout } from "../auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Users, Mail, Settings, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
export default function Nav({ admin, name }: { admin: boolean; name: string }) {
  const path = usePathname(),
    [open, toggle] = useState(false);
  const items = admin
    ? ([
        ["Visão geral", "/admin", House],
        ["Clientes", "/admin/clientes", Users],
        ["Convites", "/admin/convites", Mail],
        ["Configurações", "/admin/configuracoes", Settings],
      ] as const)
    : ([
        ["Meus eventos", "/painel", House],
        ["Minha conta", "/painel/conta", Settings],
      ] as const);
  return (
    <aside>
      <Brand />
      <button
        className="menu"
        aria-expanded={open}
        aria-label="Menu"
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? "opened" : ""}>
        {items.map(([title, url, Icon]) => (
          <Link
            aria-current={
              path === url ||
              (path.startsWith(url + "/") && url.split("/").length > 2)
                ? "page"
                : undefined
            }
            key={url}
            href={url}
            onClick={() => toggle(false)}
          >
            <Icon />
            {title}
          </Link>
        ))}
        <hr />
        <span>{name}</span>
        <form action={logout}>
          <button>
            <LogOut />
            Sair
          </button>
        </form>
      </nav>
    </aside>
  );
}
