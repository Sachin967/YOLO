import { Avatar, Button, Heading, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Text } from "@chakra-ui/react";
import { faEllipsis, faHeart, faComment } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { posts, users } from "../config/axios";
import { useDispatch, useSelector } from "react-redux";
import { useDisclosure } from "@chakra-ui/react";
import EditProfileDrawer from "../Components/Modals/EditProfileDrawer";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddCoverPicModal from "../Components/AddCoverPicModal";
import useCustomToast from "../config/toast";
import FollowersModal from "../Components/Modals/FollowersModal";
import FollowingModal from "../Components/Modals/FollowingModal";
import FullPost from "../Components/FullPost";
import { SavePost, fetchLikedPost, fetchSavedPost, handleLike } from "../API/api";
import { ChatState } from "../Context/ChatProvider";
import { debounce } from "lodash";
const Profile = () => {
	const { userdetails } = useSelector((state) => state.auth);
	const id = userdetails._id;
	const Navigate = useNavigate();
	const showToast = useCustomToast();
	const dispatch = useDispatch();
	const [user, setUser] = useState({});
	const [Posts, setPosts] = useState([]);
	const [likedPost, setLikedPost] = useState({});
	const [hoveredPostId, setHoveredPostId] = useState(null);
	const debouncedSetHoveredPostId = debounce(setHoveredPostId, 100); // Adjust the delay as needed
	const [activeTab, setActiveTab] = useState(0);
	const [isCoverPic, setCoverPic] = useState(false);
	const { isOpen: isFollowingOpen, onOpen: onFollowingOpen, onClose: onFollowingClose } = useDisclosure();
	const { isOpen: isFollowersOpen, onOpen: onFollowersOpen, onClose: onFollowersClose } = useDisclosure();
	// const [openModal, setOpenModal] = useState(false);
	const { isOpen: isPostModalOpen, onOpen: onOpenPostModal, onClose: onClosePostModal } = useDisclosure();
	const { isOpen: isModalPostOpen, onOpen: onPostModalOpen, onClose: onPostModalClose } = useDisclosure();
	const [savepost, setSavePost] = useState(false);
	const [likeCount, setLikeCount] = useState();
	const [like, setLiked] = useState(false);
	const { savedpost, setSavedPost } = ChatState();
	const [userData, setUserdata] = useState([]);
	// const handleHover = () => {
	// 	setisFollowing(!isFollowing);
	// };

	const likeFunction = (_id) => {
		handleLike(id, _id, setLikeCount, setLiked, fetchLikedPost, showToast, dispatch, Navigate);
	};
	const { isOpen, onOpen, onClose } = useDisclosure();
	const { isOpen: isCoverPicOpen, onOpen: onCoverPicOpen, onClose: onCoverPicClose } = useDisclosure();
	const showUserProfile = async () => {
		try {
			const user = await users.get(`/profile/${userdetails.username}`);
			if (user.data) {
				const post = await posts.get(`/likedAndUserPosts/${user.data._id}`);
				setPosts(post?.data?.likedposts);
				setLikedPost(post?.data?.posts);
				setUser(user.data);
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

	const HandleClick = (type) => {
		try {
			if (type === "cover") {
				setCoverPic(true);
			} else if (type === "pro") {
				setCoverPic(false);
			}
			onCoverPicOpen();
		} catch (error) {}
	};

	useEffect(() => {
		showUserProfile();
		fetchUserByPostId(id);
	}, []);

	const PostSave = async (postId) => {
		try {
			const fetchedPosts = await SavePost({ postId, id });
			setSavePost(fetchedPosts);
			fetchSavedPost(setSavedPost, id);
		} catch (error) {
			console.log(error);
		}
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
	return (
		<>
			<div className="mx-auto w-full max-w-[900px] min-h-screen border-x border-gray-200 dark:border-gray-800">
				<div className="relative">
					<button
						onClick={() => HandleClick("cover")}
						className="block w-full"
						aria-label="Change cover photo">
						{user?.coverpic?.url ? (
							<img className="aspect-[3/1] w-full object-cover" src={user.coverpic.url} alt="Cover" />
						) : (
							<div className="aspect-[3/1] w-full bg-gradient-to-br from-purple-200 via-purple-100 to-sky-100 dark:from-purple-950 dark:via-zinc-900 dark:to-sky-950" />
						)}
					</button>
					<button
						onClick={() => HandleClick("pro")}
						aria-label="Change profile photo"
						className="absolute left-4 sm:left-6 -bottom-12 sm:-bottom-16 rounded-full ring-4 ring-white dark:ring-black">
						<Avatar name={user?.name} src={user?.propic?.url} className="!h-24 !w-24 sm:!h-32 sm:!w-32" />
					</button>
				</div>
				<div className="flex justify-end px-4 sm:px-6 pt-3">
					<button
						onClick={onOpen}
						className="rounded-full border border-gray-300 dark:border-gray-700 px-4 py-1.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-900">
						Edit profile
					</button>
				</div>
				<div className="px-4 sm:px-6 pt-6 sm:pt-8 pb-4">
					<h1 className="text-xl sm:text-2xl font-bold leading-tight">{user?.name}</h1>
					<p className="text-[15px] text-gray-500">@{user?.username}</p>
					{user?.bio && <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line">{user.bio}</p>}
					<div className="mt-3 flex gap-5 text-[15px]">
						<button onClick={() => onFollowingOpen()} className="hover:underline">
							<span className="font-semibold">{user?.following?.length || 0}</span>{" "}
							<span className="text-gray-500">Following</span>
						</button>
						<button onClick={() => onFollowersOpen()} className="hover:underline">
							<span className="font-semibold">{user?.followers?.length || 0}</span>{" "}
							<span className="text-gray-500">Followers</span>
						</button>
					</div>
				</div>
				<FollowersModal
					userId={userdetails._id}
					onFollowersClose={onFollowersClose}
					isFollowersOpen={isFollowersOpen}
				/>
				<FollowingModal
					userId={userdetails._id}
					onFollowingClose={onFollowingClose}
					isFollowingOpen={isFollowingOpen}
				/>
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
											{/* {/* Overlay for Like and Comment counts  */}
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
						<TabPanel className="!p-1 sm:!p-2">
							<div className="grid grid-cols-3 gap-1 sm:gap-2">
								{Posts.map((post) => (
									<div
										onClick={onOpenPostModal}
										key={post._id} // Assuming 'postId' is a unique identifier for each post
										className="relative aspect-square cursor-pointer overflow-hidden bg-gray-100 dark:bg-gray-900"
										onMouseEnter={() => debouncedSetHoveredPostId(post._id)}
										onMouseLeave={() => setHoveredPostId(null)}>
										<img
											src={post?.media}
											alt={`post-${post._id}`}
											className="h-full w-full object-cover"
										/>
										{/* Overlay for Like and Comment counts */}
										{hoveredPostId === post._id && (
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
													isPostModalOpen={isPostModalOpen}
													onClosePostModal={onClosePostModal}
													likeCount={likeCount}
													poster={post}
													postuser={userdetails}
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
				<EditProfileDrawer showUserProfile={showUserProfile} user={user} isOpen={isOpen} onClose={onClose} />
				<AddCoverPicModal
					showUserProfile={showUserProfile}
					isOpen={isCoverPicOpen}
					username={userdetails.username}
					onClose={onCoverPicClose}
					isCoverPic={isCoverPic}
				/>
			</div>
		</>
	);
};
export default Profile;
