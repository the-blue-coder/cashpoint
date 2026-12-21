"use client";

import { Link } from "@/lib/i18n";
import { navIconCls } from "@/lib/utils";

const NavIcon: React.FC<TNavIconProps> = ({ icon, label, href, onClick, active }) => {
	if (href) {
		return (
			<Link href={href} title={label} className={navIconCls(active)} onClick={onClick}>
				{icon}
			</Link>
		);
	}

	return (
		<button title={label} onClick={onClick} className={navIconCls(active)}>
			{icon}
		</button>
	);
};

type TNavIconProps = {
	active?: boolean;
	href?: string;
	icon: React.ReactNode;
	label: string;
	onClick?: () => void;
};

export default NavIcon;
