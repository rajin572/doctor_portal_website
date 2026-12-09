"use client";

import { ChevronsUpDown, LogOut } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AvatarMonogram } from "@/components/ui/avatar";
import { logout } from "@/service/AuthService/AuthServiceAPi";
import type { ShellUser } from "./ShellContext";
import { getAvatar } from "@/utils/getAvatar";
import { tap } from "@/styles/ui";

/** Sidebar icon button (account menu, close drawer). */
export const SIDE_BTN =
  "grid size-8 flex-none cursor-pointer place-items-center rounded-[6px] [border:0] bg-transparent text-sidebar-ink outline-none hover:bg-[rgb(255_255_255/.08)] aria-expanded:bg-[rgb(255_255_255/.08)] focus-visible:shadow-[0_0_0_3px_rgb(159_211_203/.45)]";

const MENU_CLASS = "min-w-[228px] rounded-[12px] border border-line-color bg-primary-color p-1 shadow-[var(--shadow-overlay)] ring-0";

const MenuBody = ({ user }: { user: ShellUser }) => (
  <>
    <div className="grid px-2.5 pt-2 pb-2.5 leading-[1.35]">
      <b className="font-medium">{user.fullName}</b>
      <span className="text-[12.5px] text-lighter-color">{user.email}</span>
    </div>
    <DropdownMenuSeparator />
    <DropdownMenuItem className="h-[34px] w-full [border:0] bg-transparent text-left whitespace-nowrap [color:inherit] hover:bg-highlight-color data-highlighted:bg-highlight-color" onClick={() => logout()}>
      <LogOut size={15} aria-hidden="true" />
      Log out
    </DropdownMenuItem>
  </>
);

/** The avatar shows initials, so the name starts with them (WCAG 2.5.3, label in name): voice users can say "click AU". */
const accountLabel = (user: ShellUser) => `${getAvatar(user.fullName)}, account menu`;

/** Account menu in the sidebar footer (desktop): opens upward; logout clears the httpOnly cookie on the server. */
export function NavUser({ user }: { user: ShellUser }) {
  return (
    <div className="relative mt-auto flex items-center gap-2.5 border-t border-t-[rgb(201_217_214/.16)] px-1 pt-3 pb-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
      <DropdownMenu>
        <DropdownMenuTrigger className="hidden cursor-pointer rounded-[7px] [border:0] bg-transparent p-0 group-data-[collapsible=icon]:grid" aria-label={accountLabel(user)}>
          <AvatarMonogram name={user.fullName} size="sm" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="end" className={MENU_CLASS}>
          <MenuBody user={user} />
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="flex group-data-[collapsible=icon]:hidden"><AvatarMonogram name={user.fullName} size="sm" /></span>
      <div className="grid min-w-0 flex-1 leading-[1.3] group-data-[collapsible=icon]:hidden">
        <b className="text-[13px] font-medium text-sidebar-active">{user.fullName}</b>
        <span className="overflow-hidden text-[12px] text-ellipsis whitespace-nowrap text-sidebar-muted">{user.email}</span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className={`${SIDE_BTN} group-data-[collapsible=icon]:hidden`} aria-label="Account menu">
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
      <DropdownMenuTrigger className={tap} aria-label={accountLabel(user)}>
        <AvatarMonogram name={user.fullName} size="sm" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={`${MENU_CLASS} min-w-[240px]`}>
        <MenuBody user={user} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
