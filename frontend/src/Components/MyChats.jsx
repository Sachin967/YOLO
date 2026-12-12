import { Avatar, useDisclosure } from "@chakra-ui/react";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useState } from "react";
import { messaging, users } from "../config/axios";
import { useSelector } from "react-redux";
import GroupChatModal from "./Modals/GroupChatModal";
import { ChatState } from "../Context/ChatProvider";
const MyChats = ({ userId, fetchAgain, people, setpeople, peopleMessaged, setPeopleMessaged, FetchChats }) => {
	const [search, setSearch] = useState("");
	const [showSearch, setShowSearch] = useState(false);
	const [follow, setFollow] = useState([]);
	const [chat, setChat] = useState([]);
	const { userdetails } = useSelector((state) => state.auth);
	// const [peopleMessaged, setPeopleMessaged] = useState([]);
	const { isOpen, onOpen, onClose } = useDisclosure();
	const { selectedUsers, setSelectedUsers, chatdata, setChatData, updatedName, updatedImage } = ChatState();
	const [selectedChatId, setSelectedChatId] = useState(null);
	const handleChatSelection = async (chat) => {
		setSelectedChatId(chat._id === selectedChatId ? null : chat._id);
	};
	useEffect(() => {
		if (userId) {
			AccessChats(userId);
		}
		SearchUsers();

		searchGroupChat();
	}, [fetchAgain]);

	const AccessChats = async (userId) => {
		try {
			const res = await messaging.post("/accesschat", { userId });
			if (res.data) {
				setSelectedUsers(res.data.chatData);
				// setChatData(res.data.response);
			}
			const user = await users.get(`/getuser/${userId}`);
			if (user.data) {
				setChatData(user.data);
			}
		} catch (error) {
			console.error(error);
		}
	};
	const handleAccessChat = async (chat) => {
		if (!chat.isGroupChat) {
			const loggedInUserId = userdetails._id;
			const User = chat.users.find((user) => user !== loggedInUserId);
			if (User) {
				AccessChats(User);
			} else {
				console.log("No user ID found in the chat");
			}
		}
		const readmessage = await messaging.post(`/readmessage/${chat._id}`);
		console.log(readmessage?.data);
	};
	const SearchUsers = () => {
		users
			.get(`/searchuser/${userdetails._id}`)
			.then((res) => {
				if (res.data) {
					setFollow(res.data);
				}
			})
			.catch((err) => console.log(err));
	};

	const searchGroupChat = () => {
		messaging
			.get(`/searchchat/${userdetails._id}`)
			.then((res) => {
				if (res.data) {
					setChat(res.data);
				}
			})
			.catch((err) => console.log(err));
	};
	const filteredFollowers = follow.followers || [];
	const filteredFollowing = follow.following || [];

	const filteredUsersSet = new Set();
	const combinedUsers = filteredFollowers.concat(filteredFollowing).concat(chat);

	const uniqueUsers = combinedUsers.filter((user) => {
		if (user && user._id && !filteredUsersSet.has(user._id)) {
			filteredUsersSet.add(user._id);
			return true;
		}
		return false;
	});

	const filteredUsers = uniqueUsers.filter((user) => {
		const hasChatName = user?.chatName && user.chatName.toLowerCase().includes(search.toLowerCase());
		const hasName = user?.name && user.name.toLowerCase().includes(search.toLowerCase());
		const hasUsername = user?.username && user.username.toLowerCase().includes(search.toLowerCase());
		return hasChatName || hasName || hasUsername;
	});

	const renderChatDetails = (chat) => {
		const isSelected = chat._id === selectedChatId;
		if (chat.isGroupChat) {
			return (
				<>
					<div
						onClick={() => handleChatSelection(chat)}
						className={`flex w-full items-center gap-3 px-4 py-3 ${isSelected ? "bg-purple-50 dark:bg-zinc-900" : ""}`}
						key={chat._id}>
						<Avatar size="md" name={updatedName || chat?.chatName} src={updatedImage || chat?.groupImage?.url} />
						<div className="min-w-0 flex-1">
							<h2 className="truncate text-[15px] font-semibold">
								{updatedName || chat?.chatName}
							</h2>
							{console.log(chat?.latestMessage)}
							{typeof chat?.latestMessage?.content === "object" ? (
								<h1
									className={`truncate ${chat?.latestMessage?.readBy.includes(userdetails._id) ? "" : "font-semibold text-gray-900 dark:text-white"}`}>
									Send a photo
								</h1>
							) : (
								<div className="flex min-w-0 items-center text-sm text-gray-500">
									{chat?.latestMessage?.senderId === userdetails._id && (
										<span className="me-1 shrink-0">You: </span>
									)}
									<h1
										className={`truncate ${chat?.latestMessage?.readBy.includes(userdetails._id) ? "" : chat?.latestMessage?.senderId === userdetails._id ? "" : "font-semibold text-gray-900 dark:text-white"}`}>
										{chat?.latestMessage?.content}
									</h1>
								</div>
							)}
						</div>
					</div>
				</>
			);
		} else {
			if (people.length > 0) {
				const otherUser = people?.find((u) => chat.users.includes(u._id) && u._id !== userdetails._id);
				if (otherUser) {
					return (
						<>
							<div
								onClick={() => handleChatSelection(chat)}
								className={`flex w-full items-center gap-3 px-4 py-3 ${isSelected ? "bg-purple-50 dark:bg-zinc-900" : ""}`}
								key={chat._id}>
								<Avatar size="md" name={otherUser?.name} src={otherUser?.propic?.url} />
								<div className="min-w-0 flex-1">
									<h2 className="truncate text-[15px] font-semibold">
										{otherUser?.name}
									</h2>
									{typeof chat?.latestMessage?.content === "object" ? (
										<h1
											className={`truncate ${chat?.latestMessage?.readBy.includes(userdetails._id) ? "" : "font-semibold text-gray-900 dark:text-white"}`}>
											Photo
										</h1>
									) : (
										<div className="flex min-w-0 items-center text-sm text-gray-500">
											{chat?.latestMessage?.senderId === userdetails._id && (
												<span className="me-1 shrink-0">
													You:{" "}
												</span>
											)}
											<h1
												className={`truncate ${chat?.latestMessage?.readBy.includes(userdetails._id) ? "" : chat?.latestMessage?.senderId === userdetails._id ? "" : "font-semibold text-gray-900 dark:text-white"}`}>
												{chat?.latestMessage?.content}
											</h1>
										</div>
									)}
								</div>
								
							</div>
						</>
					);
				}
			}
		}
		return null;
	};

	const combinedComponents =
		follow.followers &&
		filteredUsers.map((user) => {
			if (user?.isGroupChat) {
				return (
					<div key={user._id} className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-950">
						<Avatar size="md" name={user?.chatName} src={user?.groupImage?.url} />
						<h2 className="truncate text-[15px] font-semibold">{user?.chatName}</h2>
						{/* <h2 className="truncate text-sm text-gray-500">@{user?.username}</h2> */}
					</div>
				);
			} else {
				return (
					<div
						key={user._id}
						className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-950"
						onClick={() => AccessChats(user._id)}>
						<Avatar size="md" name={user?.name} src={user?.propic?.url} />
						<h2 className="truncate text-[15px] font-semibold">{user?.name}</h2>
						<h2 className="truncate text-sm text-gray-500">@{user?.username}</h2>
					</div>
				);
			}
		});

	return (
		<div className="flex h-full min-h-0 flex-col">
			<div className="flex items-center justify-between px-4 pt-4 pb-2">
				<h2 className="text-xl font-bold">Messages</h2>
				<svg
					onClick={onOpen}
					className="cursor-pointer rounded-full p-1 hover:bg-gray-100 dark:hover:bg-gray-900"
					aria-label="Create new Group"
					fill="currentColor"
					height="26"
					role="img"
					viewBox="0 0 24 24"
					width="26">
					<title>Create new group</title>
					<path
						d="M12.202 3.203H5.25a3 3 0 0 0-3 3V18.75a3 3 0 0 0 3 3h12.547a3 3 0 0 0 3-3v-6.952"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"></path>
					<path
						d="M10.002 17.226H6.774v-3.228L18.607 2.165a1.417 1.417 0 0 1 2.004 0l1.224 1.225a1.417 1.417 0 0 1 0 2.004Z"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"></path>
					<line
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						x1="16.848"
						x2="20.076"
						y1="3.924"
						y2="7.153"></line>
				</svg>
			</div>
			<div className="relative px-4 pb-2">
				<input
					value={search}
					onChange={(e) => {
						setSearch(e.target.value);
					}}
					onClick={(e) => setShowSearch(true)}
					type="text"
					placeholder="Search"
					className="w-full rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-zinc-900 py-2.5 pl-10 text-[15px] outline-none focus:border-purple-400"
					style={{ paddingRight: "2rem" }}
				/>
				<FontAwesomeIcon
					icon={faMagnifyingGlass}
					className="absolute left-8 top-[21px] -translate-y-1/2 text-sm text-gray-500"
				/>
			</div>
			<GroupChatModal FetchChats={FetchChats} filteredUsers={filteredUsers} isOpen={isOpen} onClose={onClose} />
			{showSearch ? (
				<div className="min-h-0 flex-1 overflow-y-auto">
					{search === "" ? (
						<>
							<div>
								{peopleMessaged?.map((chat) => (
									<React.Fragment key={chat?._id}>
										<div
											onClick={() => {
												setSelectedUsers(chat);
												handleAccessChat(chat);
											}}
											className="flex cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-950">
											{renderChatDetails(chat)}
										</div>
									</React.Fragment>
								))}
							</div>
						</>
					) : (
						<>{combinedComponents}</>
					)}
				</div>
			) : (
				<div className="min-h-0 flex-1 overflow-y-auto">
					{peopleMessaged?.map((chat) => (
						<React.Fragment key={chat?._id}>
							<div
								onClick={() => {
									setSelectedUsers(chat);
									handleAccessChat(chat);
								}}
								className="flex cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-950">
								{renderChatDetails(chat)}
							</div>
						</React.Fragment>
					))}
				</div>
			)}
		</div>
	);
};
export default MyChats;
