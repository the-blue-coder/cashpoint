import { Wallet } from "lucide-react";
import useLogo from "./hooks/useLogo";

const Logo: React.FC<TLogoProps> = ({ size = "md", showWordmark = true, className = "" }) => {
	const { gap, iconSize, markSize, radius, textSize, wordmark } = useLogo({ size });

	return (
		<span className={`inline-flex items-center ${gap} ${className}`}>
			<span
				className={`inline-flex items-center justify-center ${markSize} ${radius} text-white shadow-sm`}
				style={{ background: "linear-gradient(135deg, #FF6600 0%, #FFCC00 50%, #ED1C24 100%)" }}
				aria-hidden="true"
			>
				<Wallet size={iconSize} strokeWidth={2.25} />
			</span>
			{showWordmark && <span className={`font-semibold tracking-tight ${textSize}`}>{wordmark}</span>}
		</span>
	);
};

type TLogoProps = {
	className?: string;
	showWordmark?: boolean;
	size?: "sm" | "md" | "lg";
};

export default Logo;
