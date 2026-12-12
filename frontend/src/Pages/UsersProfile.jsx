import {
	Avatar,
	Heading,
	Modal,
	ModalContent,
	ModalOverlay,
	Tab,
	TabList,
	TabPanel,
	TabPanels,
	Tabs,
	Text,
	useDisclosure
} from "@chakra-ui/react";
import { faComment, faEllipsis, faHeart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import EditProfileDrawer from "../Components/Modals/EditProfileDrawer";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { posts, users } from "../config/axios";
import { useDispatch, useSelector } from "react-redux";
import useCustomToast from "../config/toast";
import FollowersModal from "../Components/Modals/FollowersModal";
import FollowingModal from "../Components/Modals/FollowingModal";
import ReportUserModal from "../Components/Modals/ReportUserModal";
import { modalTheme } from "../config/ChakraModalconfig";
import { SavePost, fetchLikedPost, fetchSavedPost, handleLike } from "../API/api";
import { ChatState } from "../Context/ChatProvider";
import FullPost from "../Components/FullPost";

const UsersProfile = () => {
	const [user, setUser] = useState({});
	const [post, setPosts] = useState([]);
	const [likedPost, setLikedPost] = useState({});
	const [follow, setFollow] = useState(false);
	const [reqested, setRequested] = useState(false);
	const [hoveredPostId, setHoveredPostId] = useState(null);
	const [activeTab, setActiveTab] = useState(0);
	const { username } = useParams();
	const { userdetails } = useSelector((state) => state.auth);
	const id = userdetails._id;
	const isCurrentUser = userdetails.username === username;
	const { isOpen: isFollowingOpen, onOpen: onFollowingOpen, onClose: onFollowingClose } = useDisclosure();
	const { isOpen: isFollowersOpen, onOpen: onFollowersOpen, onClose: onFollowersClose } = useDisclosure();
	const { isOpen: isOptionOpen, onOpen: onOptionOpen, onClose: onOptionClose } = useDisclosure();
	const { isOpen: isReportOpen, onOpen: onReportOpen, onClose: onReportClose } = useDisclosure();
	const { isOpen: isPostModalOpen, onOpen: onOpenPostModal, onClose: onClosePostModal } = useDisclosure();
	const { isOpen: isModalPostOpen, onOpen: onPostModalOpen, onClose: onPostModalClose } = useDisclosure();
	const Navigate = useNavigate();
	const dispatch = useDispatch();
	const showToast = useCustomToast();
	const { setSavedPost } = ChatState();
	const [likeCount, setLikeCount] = useState();
	const [like, setLiked] = useState(false);
	const [savepost, setSavePost] = useState(false);
	const [isPrivate, setIsPrivate] = useState(false);
	const isEmpty = (user) => {
		return Object.keys(user).length === 0;
	};
	useEffect(() => {
		// Update follow state when the user object is available
		const emp = isEmpty(user);
		console.log("kk");
		if (!emp) {
			console.log("hii");
			setFollow(user?.followers.includes(userdetails._id));
			setRequested(user?.followRequests.includes(userdetails._id));
		}
	}, [user, userdetails._id]);
	const HandleMessageClick = (userId) => {
		Navigate(`/messages/${userId}`);
	};
	const PostSave = async (postId) => {
		try {
			const fetchedPosts = await SavePost({ postId, id });
			setSavePost(fetchedPosts);
			fetchSavedPost(setSavedPost, id);
		} catch (error) {
			console.log(error);
		}
	};
	const showUserProfile = async () => {
		try {
			const res = await users.get(`/profile/${username}`);
			if (res.data._id) {
				setUser(res.data);
				setIsPrivate(res.data.isPrivate);
				const post = await posts.get(`/likedAndUserPosts/${res.data._id}`);
				setLikedPost(post?.data?.likedposts);
				setPosts(post?.data?.posts);
			}
		} catch (error) {
			if (error.response && error.response.status === 403) {
				// Handle 403 Forbidden error
				Error403(error, showToast, dispatch, Navigate);
			} else {
				console.error("Error:", error);
			}
		}
	};

	// const isPrivate = user.isPrivate

	// const isFollow = user?.following.some((u) => u._id === userdetails._id)

	const likeFunction = (_id) => {
		handleLike(id, _id, setLikeCount, setLiked, fetchLikedPost, showToast, dispatch, Navigate);
	};

	const generatePostUserFunction = (postId) => {
		return fetchUserByPostId(postId);
	};

	const fetchUserByPostId = async (postId) => {
		const user = posts.get(`/getusers/${postId}`);
		const userId = user?.data;
		if (userId) {
			return await users.get(`/getuser/${userId}`);
		}
	};

	const FollowUsers = (userId) => {
		console.log(userId);
		users
			.post("/follow-unfollow", { userId, id: userdetails._id })
			.then((res) => {
				console.log(res);
				if (res.data.status === "followed") {
					console.log("follow");
					setFollow(true);
					showUserProfile();
				} else if (res.data.status === "unfollowed") {
					console.log("unfollow");
					setFollow(false);
					showUserProfile();
				}
			})
			.catch((error) => {
				if (error.response && error.response.status === 403) {
					// Handle 403 Forbidden error
					Error403(error, showToast, dispatch, Navigate);
				} else {
					console.error("Error:", error);
				}
			});
	};

	const SendFollowRequest = (userId) => {
		users
			.post("/followrequest", { userId, id: userdetails._id })
			.then((res) => {
				console.log(res);
				if (res.data.status === "requested") {
					console.log("requested");
					setRequested(true);
					showUserProfile();
				} else if (res.data.status === "removed") {
					console.log("removed");
					setRequested(false);
					showUserProfile();
				}
			})
			.catch((error) => {
				if (error.response && error.response.status === 403) {
					// Handle 403 Forbidden error
					Error403(error, showToast, dispatch, Navigate);
				} else {
					console.error("Error:", error);
				}
			});
	};

	useEffect(() => {
		if (isCurrentUser) {
			Navigate("/profile");
		}
		showUserProfile();

		// const isFollow = user?.following.some((u) => u._id === userdetails._id)
	}, [username]);
	const [isFollowing, setisFollowing] = useState();

	const handleHover = () => {
		setisFollowing(!isFollowing);
	};
	return (
		<div className="mx-auto w-full max-w-[900px] min-h-screen border-x border-gray-200 dark:border-gray-800">
			<div className="relative">
				{user?.coverpic?.url ? (
					<img className="aspect-[3/1] w-full object-cover" src={user.coverpic.url} alt="Cover" />
				) : (
					<div className="aspect-[3/1] w-full bg-gradient-to-br from-purple-200 via-purple-100 to-sky-100 dark:from-purple-950 dark:via-zinc-900 dark:to-sky-950" />
				)}
				<div className="absolute left-4 sm:left-6 -bottom-12 sm:-bottom-16 rounded-full ring-4 ring-white dark:ring-black">
					<Avatar name={user?.name} src={user?.propic?.url} className="!h-24 !w-24 sm:!h-32 sm:!w-32" />
				</div>
			</div>
			<div className="flex flex-wrap items-center justify-end gap-2 px-4 sm:px-6 pt-3">
				{isPrivate && !follow ? (
					<button
						onClick={() => SendFollowRequest(user._id)}
						className={`rounded-full px-5 py-1.5 text-sm font-semibold ${
							reqested
								? "border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300"
								: "bg-gray-900 text-white dark:bg-white dark:text-black hover:opacity-90"
						}`}>
						{reqested ? "Requested" : "Follow"}
					</button>
				) : (
					<button
						onClick={() => FollowUsers(user._id)}
						className={`rounded-full px-5 py-1.5 text-sm font-semibold ${
							follow
								? "border border-gray-300 dark:border-gray-700 hover:border-red-300 hover:text-red-600"
								: "bg-gray-900 text-white dark:bg-white dark:text-black hover:opacity-90"
						}`}>
						{follow ? "Unfollow" : "Follow"}
					</button>
				)}
				{follow && (
					<button
						onClick={() => HandleMessageClick(user._id)}
						className="rounded-full border border-gray-300 dark:border-gray-700 px-5 py-1.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-900">
						Message
					</button>
				)}
				<button
					onClick={onOptionOpen}
					aria-label="More options"
					className="rounded-full border border-gray-300 dark:border-gray-700 p-2 hover:bg-gray-100 dark:hover:bg-gray-900">
					<FontAwesomeIcon icon={faEllipsis} className="h-4 w-4" />
				</button>
			</div>
			<div className="px-4 sm:px-6 pt-6 sm:pt-8 pb-4">
				<h1 className="text-xl sm:text-2xl font-bold leading-tight">{user?.name}</h1>
				<p className="text-[15px] text-gray-500">@{user?.username}</p>
				{user?.bio && <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line">{user.bio}</p>}
				<div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
					<span>
						<span className="font-semibold">{post?.length || 0}</span>{" "}
						<span className="text-gray-500">Posts</span>
					</span>
					<button onClick={() => onFollowersOpen()} className="hover:underline">
						<span className="font-semibold">{user?.followers?.length || 0}</span>{" "}
						<span className="text-gray-500">Followers</span>
					</button>
					<button onClick={() => onFollowingOpen()} className="hover:underline">
						<span className="font-semibold">{user?.following?.length || 0}</span>{" "}
						<span className="text-gray-500">Following</span>
					</button>
				</div>
				<FollowersModal
					userId={user._id}
					onFollowersClose={onFollowersClose}
					isFollowersOpen={isFollowersOpen}
				/>
				<FollowingModal
					userId={user._id}
					onFollowingClose={onFollowingClose}
					isFollowingOpen={isFollowingOpen}
				/>
			</div>

			{isPrivate && !follow ? (
				<div className="border-t border-gray-200 dark:border-gray-800 px-6 py-16 text-center">
					<p className="text-lg font-semibold">This account is private</p>
					<p className="mt-1 text-[15px] text-gray-500">Follow to see their photos and videos.</p>
				</div>
			) : (
				<Tabs className="border-t border-gray-200 dark:border-gray-800" isFitted variant="unstyled">
					<TabList className="border-b border-gray-200 dark:border-gray-800">
						<Tab
							className={`py-3 text-[15px] ${activeTab === 0 ? "font-semibold text-gray-900 dark:text-white border-b-2 border-purple-600" : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-900"}`}
							onClick={() => setActiveTab(0)}>
							Posts
						</Tab>
						<Tab
							className={`py-3 text-[15px] ${activeTab === 1 ? "font-semibold text-gray-900 dark:text-white border-b-2 border-purple-600" : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-900"}`}
							onClick={() => setActiveTab(1)}>
							Likes
						</Tab>
					</TabList>
					<TabPanels>
						<TabPanel className="!p-1 sm:!p-2">
							<div className="grid grid-cols-3 gap-1 sm:gap-2">
								{post.map((p) => (
									<div
										onClick={onOpenPostModal}
										key={p._id} // Assuming 'postId' is a unique identifier for each p
										className="relative aspect-square cursor-pointer overflow-hidden bg-gray-100 dark:bg-gray-900"
										onMouseEnter={() => setHoveredPostId(p._id)}
										onMouseLeave={() => setHoveredPostId(null)}>
										<img src={p?.media} alt={`p-${p._id}`} className="h-full w-full object-cover" />
										{/* {/* Overlay for Like and Comment counts  */}
										{hoveredPostId === p._id && (
											<div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/40 text-white font-semibold">
												<span>
													{" "}
													<FontAwesomeIcon className="pr-2" icon={faHeart} />
													{p?.likes?.length}
												</span>
												<FullPost
													postId={p?._id}
													handleLike={likeFunction}
													like={like}
													isPostModalOpen={isPostModalOpen}
													onClosePostModal={onClosePostModal}
													likeCount={likeCount}
													poster={p}
													postuser={generatePostUserFunction(p?._id)}
													savepost={savepost}
													PostSave={PostSave}
												/>
												<span>
													{" "}
													<FontAwesomeIcon className="pr-2" icon={faComment} />
													{p?.comments?.length}
												</span>
											</div>
										)}
									</div>
								))}
							</div>
						</TabPanel>
						<TabPanel className="!p-1 sm:!p-2">
							<div className="grid grid-cols-3 gap-1 sm:gap-2">
								{likedPost.length > 0 &&
									likedPost.map((post) => (
										<div
											onClick={onPostModalOpen}
											key={post?._id} // Assuming 'postId' is a unique identifier for each post
											className="relative aspect-square cursor-pointer overflow-hidden bg-gray-100 dark:bg-gray-900"
											onMouseEnter={() => setHoveredPostId(post?._id)}
											onMouseLeave={() => setHoveredPostId(null)}>
											<img
												src={post?.media}
												alt={`post-${post?._id}`}
												className="h-full w-full object-cover"
											/>
											{/* {/* Overlay for Like and Comment counts   */}
											{hoveredPostId === post?._id && (
												<div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/40 text-white font-semibold">
													<span>
														{" "}
														<FontAwesomeIcon className="pr-2" icon={faHeart} />
														{post?.likes?.length}
													</span>
													<FullPost
														postId={post?._id}
														handleLike={likeFunction}
														like={like}
														isPostModalOpen={isModalPostOpen}
														onClosePostModal={onPostModalClose}
														likeCount={likeCount}
														poster={post}
														postuser={generatePostUserFunction(post?._id)}
														savepost={savepost}
														PostSave={PostSave}
													/>
													<span>
														{" "}
														<FontAwesomeIcon className="pr-2" icon={faComment} />
														{post?.comments?.length}
													</span>
												</div>
											)}
										</div>
									))}
							</div>
						</TabPanel>
					</TabPanels>
				</Tabs>
			)}
			<Modal theme={modalTheme} onClick={onOptionClose} isOpen={isOptionOpen} onClose={onOptionClose}>
				<ModalOverlay />
				<ModalContent
					style={{
						position: "absolute",
						top: "30%",
						left: "35%",
						transform: "translate(-50%, 50%)",
						backgroundColor: "#131313"
					}}>
					<>
						<button
							onClick={() => {
								onReportOpen();
								onOptionClose();
							}}
							className="hover:bg-zinc-700 text-white  text-lg hover:rounded-xl">
							Report
						</button>
						<button
							onClick={onOptionClose}
							className="hover:bg-zinc-700 text-white text-lg hover:rounded-xl">
							Cancel
						</button>
					</>
				</ModalContent>
			</Modal>
			<ReportUserModal user={user} onReportClose={onReportClose} isReportOpen={isReportOpen} />
		</div>
	);
};
export default UsersProfile;
