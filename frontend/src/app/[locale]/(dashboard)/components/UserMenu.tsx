"use client";

import { LogOut, User } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import useUserMenu from "./hooks/useUserMenu";

const UserMenu: React.FC<TUserMenuProps> = ({ locale, collapsed = false }) => {
	const { email, signOutLabel, handleSignOut } = useUserMenu({ locale });

	return (
		<DropdownMenu.Root>
			<DropdownMenu.Trigger asChild>
				<button
					className="flex items-center justify-center w-8 h-8 rounded-full bg-accent text-accent-foreground cursor-pointer hover:opacity-80 transition-opacity"
					aria-label="User menu"
				>
					<User size={16} />
				</button>
			</DropdownMenu.Trigger>

			<DropdownMenu.Portal>
				<DropdownMenu.Content
					className="z-50 min-w-48 rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
					side="right"
					align="end"
					sideOffset={8}
				>
					{!collapsed && email && (
						<>
							<div className="px-2 py-1.5 text-xs text-muted-foreground truncate max-w-48">{email}</div>
							<DropdownMenu.Separator className="my-1 h-px bg-border" />
						</>
					)}
					<DropdownMenu.Item
						className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm cursor-pointer outline-none hover:bg-accent hover:text-accent-foreground"
						onSelect={handleSignOut}
					>
						<LogOut size={14} />
						{signOutLabel}
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	);
};

type TUserMenuProps = {
	locale: string;
	collapsed?: boolean;
};

export default UserMenu;
