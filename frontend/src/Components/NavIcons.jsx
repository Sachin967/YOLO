// Small inline icon set for the app shell (outline / filled pairs), 24x24 viewBox.
const base = (props) => ({
	width: 26,
	height: 26,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": true,
	...props
});

export const HomeIcon = ({ active, ...p }) => (
	<svg {...base(p)} fill={active ? "currentColor" : "none"}>
		<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
	</svg>
);
export const SearchIcon = ({ active, ...p }) => (
	<svg {...base(p)} strokeWidth={active ? 2.6 : 1.8}>
		<circle cx="11" cy="11" r="7" />
		<path d="m20 20-3.5-3.5" />
	</svg>
);
export const ProfileIcon = ({ active, ...p }) => (
	<svg {...base(p)} fill={active ? "currentColor" : "none"}>
		<circle cx="12" cy="8" r="4" />
		<path d="M4 21a8 8 0 0 1 16 0" />
	</svg>
);
export const MessageIcon = ({ active, ...p }) => (
	<svg {...base(p)} fill={active ? "currentColor" : "none"}>
		<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.1A8.5 8.5 0 1 1 21 12z" />
	</svg>
);
export const BellIcon = ({ active, ...p }) => (
	<svg {...base(p)} fill={active ? "currentColor" : "none"}>
		<path d="M18 16V11a6 6 0 1 0-12 0v5l-2 2h16z" />
		<path d="M10 21a2 2 0 0 0 4 0" />
	</svg>
);
export const BookmarkIcon = ({ active, ...p }) => (
	<svg {...base(p)} fill={active ? "currentColor" : "none"}>
		<path d="M6 3h12v18l-6-4.5L6 21z" />
	</svg>
);
export const MoreIcon = (p) => (
	<svg {...base(p)}>
		<circle cx="12" cy="12" r="9" />
		<circle cx="8" cy="12" r=".6" fill="currentColor" />
		<circle cx="12" cy="12" r=".6" fill="currentColor" />
		<circle cx="16" cy="12" r=".6" fill="currentColor" />
	</svg>
);
export const PlusIcon = (p) => (
	<svg {...base(p)} strokeWidth={2.2}>
		<path d="M12 5v14M5 12h14" />
	</svg>
);
