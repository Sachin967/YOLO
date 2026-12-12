import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faBell, faMessage, faBookmark } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import PostModal from "./Modals/PostModal";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
	Popover,
	PopoverTrigger,
	PopoverContent,
	PopoverArrow,
	PopoverCloseButton,
	Avatar,
	useDisclosure,
	Box
} from "@chakra-ui/react";
import { useLocation } from "react-router-dom";
import { ChatState } from "../Context/ChatProvider";
import { GoMoon } from "react-icons/go";
import { RiSettings5Line } from "react-icons/ri";
import { GoReport } from "react-icons/go";

import { useTheme } from "../Context/Themecontext";
import { handleLogout } from "../API/api";
import { CgMoreO, CgMoreR } from "react-icons/cg";
import { notifications } from "../config/axios";
import { socket } from "../config/Connectsocket";
import { HomeIcon, SearchIcon, ProfileIcon, MessageIcon, BellIcon, BookmarkIcon, MoreIcon, PlusIcon } from "./NavIcons";
const SideBar = ({ userinfo }) => {
	const location = useLocation();
	const { userdetails } = useSelector((state) => state.auth);
	const isHome = location.pathname.startsWith("/home");
	const isProfile = location.pathname.startsWith("/profile");
	const isNotification = location.pathname.startsWith("/notifications");
	const isMessages = location.pathname.startsWith("/messages");
	const isSearch = location.pathname.startsWith("/search");
	const isBookmark = location.pathname.endsWith("/saved");
	const { isOpen, onOpen, onClose } = useDisclosure();
	const { notify } = ChatState();
	// const [showNot, setshowNot] = useState(true);
	const [notificationCount, setNotificationCount] = useState(0);
	const { toggleTheme } = useTheme();

	const dispatch = useDispatch();
	const Navigate = useNavigate();
	const HandleNotificationCount = async () => {
		const notification = await notifications.post("/notificationread", { recipientId: userdetails._id });
		setNotificationCount(0);
	};
	const fetchunReadNotification = () => {
		notifications
			.get(`/unreadnotification/${userdetails._id}`)
			.then((res) => {
				if (res.data) {
					setNotificationCount(res.data);
				}
			})
			.catch((err) => console.log(err));
	};
	useEffect(() => {
		socket.emit("suitup", userdetails);
		socket.on("connected");
		fetchunReadNotification();
	}, []);

	socket.on("newNotification", () => {
		try {
			console.log("newNotification");
			setNotificationCount(notificationCount + 1);
		} catch (error) {
			console.error("Error handling newNotification:", error);
		}
	});

	socket.on("deletedNotification", () => {
		try {
			console.log("deletedNotification");
			setNotificationCount(notificationCount - 1);
		} catch (error) {
			console.log(error);
		}
	});
	const nav = [
		{ to: "/home", label: "Home", Icon: HomeIcon, active: isHome },
		{ to: "/search", label: "Search", Icon: SearchIcon, active: isSearch },
		{ to: "/messages", label: "Messages", Icon: MessageIcon, active: isMessages },
		{
			to: "/notifications",
			label: "Notifications",
			Icon: BellIcon,
			active: isNotification,
			badge: notificationCount,
			onClick: HandleNotificationCount
		},
		{ to: `/${userdetails.username}/saved`, label: "Bookmarks", Icon: BookmarkIcon, active: isBookmark },
		{ to: "/profile", label: "Profile", Icon: ProfileIcon, active: isProfile }
	];
	const Badge = ({ count }) =>
		count > 0 ? (
			<span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[11px] font-semibold leading-[18px] text-center">
				{count > 99 ? "99+" : count}
			</span>
		) : null;

	return (
		<>
			{/* Tablet + desktop: left rail (icons only below lg, icons + labels from lg) */}
			<aside
				aria-label="Sidebar"
				className="hidden sm:flex fixed inset-y-0 left-0 z-40 w-[76px] lg:w-[260px] flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-black px-3 py-5">
				<Link to="/home" className="flex items-center gap-3 px-2 mb-6" aria-label="YOLO home">
					<img src="/yolo2.png" alt="" className="h-10 w-10 rounded-full object-cover" />
					<span className="hidden lg:block text-2xl font-bold tracking-tight">YOLO</span>
				</Link>
				<nav className="flex flex-col gap-1">
					{nav.map(({ to, label, Icon, active, badge, onClick }) => (
						<Link
							key={label}
							to={to}
							onClick={onClick}
							title={label}
							className={`group flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-gray-100 dark:hover:bg-gray-900 ${
								active ? "font-semibold" : "font-normal text-gray-700 dark:text-gray-300"
							}`}>
							<span className="relative shrink-0">
								<Icon active={active} />
								<Badge count={badge} />
							</span>
							<span className="hidden lg:inline text-[17px]">{label}</span>
						</Link>
					))}
					<Popover placement="right-end">
						<PopoverTrigger>
							<button
								title="More"
								className="flex items-center gap-4 rounded-xl px-3 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900">
								<MoreIcon />
								<span className="hidden lg:inline text-[17px]">More</span>
							</button>
						</PopoverTrigger>
						<PopoverContent className="!w-60 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-zinc-900 shadow-lg">
							<Link
								to="/settings/change-password"
								className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-gray-100 dark:hover:bg-zinc-800">
								<RiSettings5Line className="text-xl" /> Settings
							</Link>
							<button
								onClick={() => toggleTheme()}
								className="flex w-full items-center gap-3 px-4 py-3 text-[15px] hover:bg-gray-100 dark:hover:bg-zinc-800">
								<GoMoon className="text-xl" /> Switch appearance
							</button>
							<button className="flex w-full items-center gap-3 px-4 py-3 text-[15px] hover:bg-gray-100 dark:hover:bg-zinc-800">
								<GoReport className="text-xl" /> Report a problem
							</button>
							<button
								onClick={() => handleLogout(dispatch, Navigate)}
								className="w-full border-t border-gray-200 dark:border-zinc-800 px-4 py-3 text-left text-[15px] text-red-600 hover:bg-gray-100 dark:hover:bg-zinc-800">
								Log out
							</button>
						</PopoverContent>
					</Popover>
				</nav>
				<button
					onClick={onOpen}
					title="New post"
					className="mt-6 flex h-12 w-12 lg:w-full items-center justify-center gap-2 rounded-full bg-purple-600 text-white font-semibold shadow-sm hover:bg-purple-700">
					<PlusIcon width={22} height={22} />
					<span className="hidden lg:inline">Post</span>
				</button>
			</aside>

			{/* Phones: bottom navigation bar */}
			<nav
				aria-label="Main"
				className="sm:hidden fixed bottom-0 inset-x-0 z-40 flex h-14 items-center justify-around border-t border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-black/95 backdrop-blur">
				{nav
					.filter((n) => ["Home", "Search", "Messages", "Notifications", "Profile"].includes(n.label))
					.flatMap((n, i) => {
						const item = (
							<Link
								key={n.label}
								to={n.to}
								onClick={n.onClick}
								aria-label={n.label}
								className="relative p-2">
								<n.Icon active={n.active} />
								<Badge count={n.badge} />
							</Link>
						);
						return i === 2
							? [
									<button
										key="post"
										onClick={onOpen}
										aria-label="New post"
										className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-600 text-white">
										<PlusIcon width={22} height={22} />
									</button>,
									item
								]
							: [item];
					})}
			</nav>
			<PostModal isOpen={isOpen} onClose={onClose} />
		</>
	);
};
export default SideBar;
