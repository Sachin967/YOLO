import { useCallback, useEffect, useState } from "react";
import { ChatState } from "../Context/ChatProvider";
import { messaging, users } from "../config/axios";
import useCustomToast from "../config/toast";
import ScrollableChat from "./ScrollableChat";
import { useSelector } from "react-redux";
import io from "socket.io-client";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, useDisclosure } from "@chakra-ui/react";
import { IoArrowBack } from "react-icons/io5";
import GroupInfoEditModal from "./Modals/GroupInfoEditModal";
import UsersSearchModal from "./Modals/UsersSearchModal";
import AlertLeaveGroup from "./Modals/AlertDialog";
import EmojiPicker from "emoji-picker-react";
import { CiVideoOn } from "react-icons/ci";
import { PiPaperPlaneLight } from "react-icons/pi";
import { MESSENDPOINT } from "../constants/constant";
// const ENDPOINT = "http://localhost:8000";
// const ENDPOINT = 'https://yolo.sachinms.fyi/messaging'
var socket, selectedChatCompare;
const Chat = ({ fetchAgain, setFetchAgain, FetchChats }) => {
	const [messages, setMessage] = useState([]);
	const [newMessage, setNewMessage] = useState("");
	const [user, setUser] = useState([]);
	const { userdetails } = useSelector((state) => state.auth);
	const {
		selectedUsers,
		setSelectedUsers,
		chatdata,
		notification,
		setNotification,
		updatedName,
		setUpdatedName,
		updatedImage,
		setUpdatedImage
	} = ChatState();
	const [socketConnected, setSocketConnected] = useState(false);
	const [typing, setTyping] = useState(false);
	const [isTyping, setisTyping] = useState(false);
	const [showGroupInfo, setShowGroupInfo] = useState(false);
	const [emojishow, setEmojishow] = useState(false);
	const { isOpen, onOpen, onClose } = useDisclosure();
	const { isOpen: isListUserOpen, onOpen: onListUserOpen, onClose: onListUserClose } = useDisclosure();
	const { isOpen: isAlertOpen, onOpen: onAlertOpen, onClose: onAlertClose } = useDisclosure();
	const [isLink, setLink] = useState();
	const [userId, setUserId] = useState();
	const showToast = useCustomToast();

	const addEmoji = (selectedEmoji) => {
		setNewMessage((prevText) => prevText + selectedEmoji.emoji);
	};
	useEffect(() => {
		socket = io(MESSENDPOINT, { withCredentials: true });
		socket.emit("setup", userdetails);
		socket.on("connected", () => setSocketConnected(true));
		socket.on("typing", () => setisTyping(true));
		socket.on("stop typing", () => setisTyping(false));
	}, []);

	useEffect(() => {
		fetchMessages();
		selectedChatCompare = selectedUsers;
	}, [selectedUsers]);

	useEffect(() => {
		socket.on("message received", (newMessageRecieved) => {
			console.log(newMessageRecieved);
			if (!selectedChatCompare || selectedChatCompare._id !== newMessageRecieved.chatId._id) {
				if (!notification.includes(newMessageRecieved)) {
					setNotification([newMessageRecieved, ...notification]);
					setFetchAgain(!fetchAgain);
				}
			} else {
				setMessage([...messages, newMessageRecieved]);
			}
		});
	});

	const fetchMessages = async () => {
		try {
			if (!selectedUsers) return;
			const response = await messaging.get(`/message/${selectedUsers._id}`);
			setMessage(response.data.message);
			if (response.data.user.length > 0) {
				const userIds = response.data.user;
				const str = userIds.join(",");
				const user = await users.get(`/getusers/${str}`);
				setUser(user?.data);
			}
			socket.emit("join chat", selectedUsers._id);
		} catch (error) {
			console.log(error);
		}
	};

	const typingHandler = (e) => {
		setNewMessage(e.target.value);
		if (!socketConnected) return;
		if (!typing) {
			setTyping(true);
			socket.emit("typing", selectedUsers._id);
		}
		let lastTypingTime = new Date().getTime();
		const timerLength = 3000;
		setTimeout(() => {
			let timeNow = new Date().getTime();
			let timeDiff = timeNow - lastTypingTime;
			if (timeDiff >= timerLength && typing) {
				socket.emit("stop typing", selectedUsers._id);
				setTyping(false);
			}
		}, timerLength);
	};
	function formatJoinDate(dateString) {
		const formattedDate = new Date(dateString).toLocaleString("en-US", {
			month: "long",
			year: "numeric"
		});
		return `Joined on ${formattedDate}`;
	}

	const handleShowGroupInfo = () => {
		setShowGroupInfo((prevState) => !prevState);
	};
	const openEmoji = () => {
		setEmojishow((prevEmojiShow) => !prevEmojiShow);
	};
	const Navigate = useNavigate();

	const SendMessage = () => {
		if (newMessage) {
			socket.emit("stop typing", selectedUsers._id);
			setNewMessage("");
			sendMessageToServer(newMessage, selectedUsers._id);
		}
	};
	const sendMessageToServer = (messageContent, chatId) => {
		messaging
			.post("/message", { content: messageContent, chatId })
			.then((res) => {
				if (res.data) {
					FetchChats();
					socket.emit("new message", res.data.populatedMessage);
					setMessage([...messages, res.data.populatedMessage]);
				}
			})
			.catch((err) => {
				console.log(err);
			});
	};
	const handleJoinRoom = useCallback(
		(id) => {
			console.log("id", id);
			setUserId(id);
			setLink({ video: true, link: `/room/${id}` });
			if (userId && isLink) {
				console.log(userId);
				sendMessageToServer(isLink, selectedUsers._id);
				Navigate(`/room/${userId}`);
			}
		},
		[Navigate, userId]
	);

	return (
		<>
			{selectedUsers ? (
				<div className="flex h-full min-h-0 flex-col">
					{selectedUsers.isGroupChat ? (
						<>
							{!showGroupInfo ? (
								<>
									{console.log(chatdata)}
									<div
										onClick={handleShowGroupInfo}
										className="flex cursor-pointer items-center gap-3 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
										<Avatar src={updatedImage || selectedUsers?.groupImage?.url}></Avatar>
										<h2 className="truncate text-[17px] font-semibold">
											{" "}
											{updatedName || selectedUsers?.chatName}
										</h2>
									</div>
									<div className="min-h-0 flex-1 overflow-y-auto">
										{/* <Link to={`/${selectedUsers?.chatName}`}> */}
										<div className=" mb-4  border-gray-600 ">
											<div className="mt-7">
												<img
													className="max-h-20 rounded-full mx-auto"
													src={updatedImage || selectedUsers?.groupImage?.url}
													alt=""
												/>
												<h1 className="text-center text-black dark:text-white text-[25px] font-semibold ">
													{updatedName || selectedUsers?.chatName}
												</h1>
											</div>
											{/* {isTyping ? (
												<div className="text-green-500 text-lg text-end">typing...</div>
											) : (
												<></>
											)} */}
										</div>
										{/* </Link> */}
										<div className="px-4 py-2">
											<ScrollableChat user={user} messages={messages} />
										</div>
									</div>
								</>
							) : (
								<>
									<div className="flex pb-3">
										<button
											className="text-3xl text-black dark:text-white"
											onClick={handleShowGroupInfo}>
											<IoArrowBack />
										</button>
										<h2 className="ms-3 dark:text-gray-300 text-gray-600 text-2xl">Group Info</h2>
									</div>
									<div className="flex p-3 pb-5 border-b border-gray-500 mt-5 w-full items-center">
										<Avatar src={updatedImage || selectedUsers?.groupImage?.url} />
										<h2 className="ps-3 text-xl text-black dark:text-white flex-1">
											{updatedName || selectedUsers?.chatName}
										</h2>
										{console.log(user)}
										<button onClick={onOpen} className="text-purple-700">
											Edit
										</button>
									</div>
									<GroupInfoEditModal
										groupImage={updatedImage || selectedUsers?.groupImage?.url}
										chatName={updatedName || selectedUsers?.chatName}
										chatId={selectedUsers?._id}
										isOpen={isOpen}
										onClose={onClose}
										setUpdatedImage={setUpdatedImage}
										setUpdatedName={setUpdatedName}
									/>
									<h1 className="text-2xl font-bold text-black dark:text-white pt-5">Peoples</h1>
									<div className="h-[350px] overflow-y-auto border-b">
										{user?.map((u) => (
											<div className="flex p-3 pt-5 pb-5 items-center" key={u?._id}>
												<Avatar src={u?.propic?.url} />
												<div className="ml-4">
													<h2 className="text-black dark:text-white font-semibold text-lg">
														{u?.name}
													</h2>
													<h2 className="text-gray-400">@{u?.username}</h2>
												</div>
												{/* <div className="ml-auto">
													<button className="bg-blue-500 hover:bg-blue-700 text-black dark:text-white font-bold py-2 px-4 rounded">
														Follow
													</button>
												</div> */}
											</div>
										))}
										<div className="flex">
											<button
												onClick={onListUserOpen}
												className="mx-auto text-purple-700 text-lg mt-4">
												Add People
											</button>
										</div>
									</div>
									{console.log(selectedUsers)}
									<UsersSearchModal
										chatId={selectedUsers?._id}
										userss={selectedUsers.users}
										onClose={onListUserClose}
										isOpen={isListUserOpen}
										fetchMessages={fetchMessages}
									/>
									<button
										onClick={onAlertOpen}
										className="mt-14 h-10 w-full  hover:bg-red-900/20 text-red-700 transition-opacity duration-300">
										Leave this Conversation
									</button>
									<AlertLeaveGroup
										chatId={selectedUsers?._id}
										userId={userdetails._id}
										onClose={onAlertClose}
										isOpen={isAlertOpen}
										FetchChats={FetchChats}
									/>
								</>
							)}
						</>
					) : (
						<>
							{" "}
							<div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 px-3 sm:px-4 py-3">
								<button
									onClick={() => setSelectedUsers(undefined)}
									aria-label="Back to conversations"
									className="md:hidden rounded-full p-1.5 hover:bg-gray-100 dark:hover:bg-gray-900">
									<svg
										width="22"
										height="22"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round">
										<path d="M15 18l-6-6 6-6" />
									</svg>
								</button>
								<Avatar size="sm" name={chatdata?.name} src={chatdata?.propic?.url} />
								<div className="min-w-0 flex-1 leading-tight">
									<h2 className="truncate text-[16px] font-semibold">{chatdata?.name}</h2>
									<p className="truncate text-sm text-gray-500">
										{isTyping ? "typing…" : `@${chatdata?.username}`}
									</p>
								</div>
								<button
									onClick={() => handleJoinRoom(chatdata._id)}
									aria-label="Start video call"
									className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-900">
									<CiVideoOn className="h-7 w-7" />
								</button>
							</div>
							<div className="min-h-0 flex-1 overflow-y-auto px-3 sm:px-4">
								<Link to={`/${chatdata?.username}`}>
									<div className="mb-4 border-b border-gray-200 dark:border-gray-800 py-8 text-center hover:bg-gray-50 dark:hover:bg-gray-950">
										<div>
											<Avatar
												size="xl"
												name={chatdata?.name}
												src={chatdata?.propic?.url}
												className="mx-auto"
											/>
											<h1 className="mt-3 text-center text-xl font-semibold">{chatdata?.name}</h1>
											<h2 className="text-center text-[15px] text-gray-500">
												@{chatdata?.username}
											</h2>
											{chatdata?.bio && (
												<p className="mt-2 text-center text-[15px] text-gray-500">
													{chatdata?.bio}
												</p>
											)}
											<p className="mt-2 text-center text-sm text-gray-500">
												{formatJoinDate(chatdata?.createdAt)}
											</p>
										</div>
									</div>
								</Link>
								<div className="pb-2">
									<ScrollableChat user={user} messages={messages} />
								</div>
							</div>
						</>
					)}
					{!showGroupInfo && (
						<div
							className="relative flex items-center gap-2 border-t border-gray-200 dark:border-gray-800 px-3 py-3"
							onKeyDown={(e) => e.key === "Enter" && SendMessage()}>
							<button
								onClick={openEmoji}
								aria-label="Choose an emoji"
								className="rounded-full p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950">
								<svg fill="currentColor" height="24" viewBox="0 0 24 24" width="24" aria-hidden="true">
									<path d="M15.83 10.997a1.167 1.167 0 1 0 1.167 1.167 1.167 1.167 0 0 0-1.167-1.167Zm-6.5 1.167a1.167 1.167 0 1 0-1.166 1.167 1.167 1.167 0 0 0 1.166-1.167Zm5.163 3.24a3.406 3.406 0 0 1-4.982.007 1 1 0 1 0-1.557 1.256 5.397 5.397 0 0 0 8.09 0 1 1 0 0 0-1.55-1.263ZM12 .503a11.5 11.5 0 1 0 11.5 11.5A11.513 11.513 0 0 0 12 .503Zm0 21a9.5 9.5 0 1 1 9.5-9.5 9.51 9.51 0 0 1-9.5 9.5Z"></path>
								</svg>
							</button>
							<input
								value={newMessage}
								placeholder="Message"
								className="min-w-0 flex-1 rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-zinc-900 px-4 py-2.5 text-[15px] outline-none focus:border-purple-400"
								type="text"
								onChange={typingHandler}
							/>
							<button
								onClick={SendMessage}
								aria-label="Send"
								className="rounded-full p-2 text-2xl text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950">
								<PiPaperPlaneLight />
							</button>
							{emojishow && (
								<div className="absolute bottom-16 left-3 z-20">
									<EmojiPicker onEmojiClick={addEmoji} />
								</div>
							)}
						</div>
					)}
				</div>
			) : (
				<>
					<div className="hidden md:flex h-full flex-col items-center justify-center px-6 text-center">
						<h2 className="text-2xl font-bold">Select a conversation</h2>
						<p className="mt-1 max-w-sm text-[15px] text-gray-500">
							Choose from your existing conversations, start a new one by searching
						</p>
					</div>
				</>
			)}
		</>
	);
};
export default Chat;
