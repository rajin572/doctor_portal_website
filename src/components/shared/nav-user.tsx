"use client";

import { ChevronsUpDown, LogOut } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AvatarMonogram } from "@/components/ui/avatar";
import { logout } from "@/service/AuthService/AuthServiceAPi";
import type { ShellUser } from "./ShellContext";

const MENU_CLASS = "pop min-w-[228px] rounded-[12px] border border-line-color bg-primary-color p-1 shadow-[var(--shadow-overlay)] ring-0";

const MenuBody = ({ user }: { user: ShellUser }) => (
  <>
    <div className="grid px-2.5 pt-2 pb-2.5 leading-[1.35]">
      <b className="font-medium">{user.fullName}</b>
      <span className="muted text-[12.5px]">{user.email}</span>
    </div>
    <DropdownMenuSeparator className="sep" />
    <DropdownMenuItem className="opt" onClick={() => logout()}>
      <LogOut size={15} aria-hidden="true" />
      Log out
    </DropdownMenuItem>
  </>
);

/** Account menu in the sidebar footer (desktop): opens upward; logout clears the httpOnly cookie on the server. */
export function NavUser({ user }: { user: ShellUser }) {
  return (
    <div className="side-foot">
      <DropdownMenu>
        <DropdownMenuTrigger className="av-btn" aria-label="Account menu">
          <AvatarMonogram name={user.fullName} size="sm" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="end" className={MENU_CLASS}>
          <MenuBody user={user} />
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="who-av"><AvatarMonogram name={user.fullName} size="sm" /></span>
      <div className="who">
        <b>{user.fullName}</b>
        <span>{user.email}</span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className="side-btn" aria-label="Account menu">
          <ChevronsUpDown size={16} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className={MENU_CLASS}>
          <MenuBody user={user} />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Avatar button in the mobile top bar. */
export function MobileAccountMenu({ user }: { user: ShellUser }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="tap" aria-label="Account menu">
        <AvatarMonogram name={user.fullName} size="sm" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={`${MENU_CLASS} min-w-[240px]`}>
        <MenuBody user={user} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
