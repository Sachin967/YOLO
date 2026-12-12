import { Avatar, useDisclosure } from "@chakra-ui/react";
import { faCommentAlt, faHeart, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState, lazy, Suspense } from "react";
import { notifications, posts, users } from "../config/axios";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ChatState } from "../Context/ChatProvider";
import FullPost from "../Components/FullPost";
import { NotFollowers, SavePost, fetchLikedPost, fetchSavedPost, handleLike } from "../API/api";
import useCustomToast from "../config/toast";
import Suggesions from "../Components/Suggesions";

const Notification = () => {
	const { notfollowers, setNotfollowers } = ChatState();
	const [like, setLiked] = useState(false);
	const [likeCount, setLikeCount] = useState();
	const { userdetails } = useSelector((state) => state.auth);
	const id = userdetails._id;
	const { notify, setNotify, setSavedPost } = ChatState();
	const { isOpen: isPostModalOpen, onOpen: onOpenPostModal, onClose: onClosePostModal } = useDisclosure();
	const [savepost, setSavePost] = useState(false);
	const Navigate = useNavigate();
	const showToast = useCustomToast();
	const [loading, setLoading] = useState(true);
	const [post, setPost] = useState({});
	const [user, setUser] = useState({});
	const dispatch = useDispatch();
	useEffect(() => {
		ShowNotifications();
		NotFollowers(userdetails._id, setNotfollowers);
	}, []);

	useEffect(() => {
		if (!isEmpty(user) && !isEmpty(post)) {
			onOpenPostModal();
		}
	}, [user, post, onOpenPostModal]);

	const isEmpty = (obj) => {
		return Object.keys(obj).length === 0;
	};
	const handleImageClick = (postId) => {
		fetchPostDetail(postId);
	};

	const fetchPostDetail = async (postId) => {
		try {
			const response = await posts.post("/postdetails", { postId });
			if (response.data.status) {
				const { post } = response.data.response;
				console.log(post);
				const userId = post.userId;
				const user = await users.get(`/getuser/${userId}`);
				setPost(post);
				setUser(user?.data);
			}
		} catch (error) {}
	};

	const ShowNotifications = async () => {
		const notif = await notifications.get(`/${userdetails._id}`);
		if (notif.data) {
			console.log(notif.data);
			setLoading(false);
			const { notification, senderId } = notif.data;
			if (senderId.length > 0) {
				const str = senderId.join(",");
				const user = await users.get(`/getusers/${str}`);
				if (user.data.length > 0) {
					const usrs = user.data;
					console.log(usrs);
					const notificationWithUser = notification.map((notify) => {
						const userDetail = usrs.filter((u) => u._id === notify.senderId);
						return { ...notify, userDetail: userDetail[0] };
					});
					setNotify(notificationWithUser);
				}
			}
		}
	};

	const likeFunction = (_id) => {
		handleLike(id, _id, setLikeCount, setLiked, fetchLikedPost, showToast, dispatch, Navigate);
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
	const timeAgo = (timestamp) => {
		const currentTime = new Date();
		const notificationTime = new Date(timestamp);
		const difference = currentTime.getTime() - notificationTime.getTime();
		const seconds = Math.floor(difference / 1000);
		const minutes = Math.floor(seconds / 60);
		const hours = Math.floor(minutes / 60);

		if (hours >= 24) {
			return notificationTime.toLocaleDateString(); // Display full date if more than 24 hours
		} else if (hours >= 1) {
			return `${hours} hour${hours > 1 ? "s" : ""} ago`;
		} else if (minutes >= 1) {
			return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
		} else {
			return `${seconds} second${seconds !== 1 ? "s" : ""} ago`;
		}
	};
	const today = new Date();
	const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
	const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
	const todayNotifications = [];
	const thisWeekNotifications = [];
	const thisMonthNotification = [];
	const earlierNotification = [];

	notify.forEach((notification) => {
		const notificationDate = new Date(notification.createdAt);

		if (notificationDate >= todayStart) {
			todayNotifications.push(notification);
		} else if (notificationDate >= startOfWeek) {
			thisWeekNotifications.push(notification);
		} else if (notificationDate >= startOfMonth) {
			thisMonthNotification.push(notification);
		} else if (notificationDate >= startOfMonth) {
			thisMonthNotification.push(notification);
		} else {
			earlierNotification.push(notification);
		}
	});

	const handleConfirm = (not) => {
		notifications
			.post("/requestconfirm", { noti: not })
			.then((res) => {
				if (res.data) {
					ShowNotifications();
				}
			})
			.catch((err) => console.log(err));
	};

	const handleDelete = (not) => {
		console.log(not);
		notifications
			.delete(`/requestdelete/${not._id}`)
			.then((res) => {
				if (res.data) {
					ShowNotifications();
				}
			})
			.catch((err) => console.log(err));
	};

	const renderNotification = (not) => {
		return (
			<>
				<div
					className="flex items-center gap-3 overflow-hidden px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-950"
					key={not._id}>
					{not?.notificationType === "like" && (
						<>
							<FontAwesomeIcon
								className="w-5 shrink-0 text-lg"
								icon={faHeart}
								style={{ color: "#ff3040" }}
							/>
							<Link to={`/${not?.userDetail?.username}`}>
								<Avatar size={"sm"} className="shrink-0" src={not?.userDetail?.propic?.url} />
							</Link>
							<Link to={`/${not?.userDetail?.username}`} className="min-w-0 flex-1">
								{" "}
								<h2 className="text-[15px] leading-snug break-words">
									<span className="font-semibold">@{not?.userDetail?.username}</span> just liked your
									post
								</h2>
							</Link>
							<img
								onClick={() => handleImageClick(not?.entityID)}
								className="h-11 w-11 shrink-0 cursor-pointer rounded-md object-cover"
								src={not?.Postimage}
								alt=""
							/>{" "}
							<FullPost
								postId={not?.entityID}
								handleLike={likeFunction}
								like={like}
								onClosePostModal={onClosePostModal}
								isPostModalOpen={isPostModalOpen}
								likeCount={likeCount}
								poster={post}
								postuser={user}
								savepost={savepost}
								PostSave={PostSave}
							/>
						</>
					)}
					{not?.notificationType === "follow" && (
						<>
							<FontAwesomeIcon
								className="w-5 shrink-0 text-lg"
								icon={faUser}
								style={{ color: "#1d9bf0" }}
							/>
							<Link to={`/${not?.userDetail?.username}`}>
								{" "}
								<Avatar size={"sm"} className="shrink-0" src={not?.userDetail?.propic?.url} />
							</Link>
							<Link to={`/${not?.userDetail?.username}`} className="min-w-0 flex-1">
								{" "}
								<h2 className="text-[15px] leading-snug break-words">
									<span className="font-semibold">@{not?.userDetail?.username}</span> started
									following you
								</h2>
							</Link>
						</>
					)}
					{not?.notificationType === "request" && (
						<>
							<FontAwesomeIcon
								className="w-5 shrink-0 text-lg"
								icon={faUser}
								style={{ color: "#1d9bf0" }}
							/>
							<Link to={`/${not?.userDetail?.username}`}>
								{" "}
								<Avatar size={"sm"} className="shrink-0" src={not?.userDetail?.propic?.url} />
							</Link>
							<Link to={`/${not?.userDetail?.username}`} className="min-w-0 flex-1">
								{" "}
								<h2 className="text-[15px] leading-snug break-words">
									<span className="font-semibold">@{not?.userDetail?.username}</span> requested to
									follow you
								</h2>
							</Link>
							<button
								onClick={() => handleConfirm(not)}
								className="ml-auto rounded-full bg-gray-900 px-4 py-1.5 text-sm font-semibold text-white dark:bg-white dark:text-black">
								Confirm
							</button>
							<button
								onClick={() => handleDelete(not)}
								className="rounded-full border border-gray-300 dark:border-gray-700 px-4 py-1.5 text-sm font-semibold">
								Delete
							</button>
						</>
					)}
					{not?.notificationType === "comment" && (
						<>
							<FontAwesomeIcon
								className="w-5 shrink-0 text-lg"
								icon={faCommentAlt}
								style={{ color: "#1d9bf0" }}
							/>
							<Link to={`/${not?.userDetail?.username}`}>
								{" "}
								<Avatar size={"sm"} className="shrink-0" src={not?.userDetail?.propic?.url} />
							</Link>
							<Link to={`/${not?.userDetail?.username}`} className="min-w-0 flex-1">
								{" "}
								<h2 className="text-[15px] leading-snug break-words">
									<span className="font-semibold">@{not?.userDetail?.username}</span> commented on
									your post
								</h2>
							</Link>
							<img
								onClick={() => handleImageClick(not?.entityID)}
								className="h-11 w-11 shrink-0 rounded-md object-cover"
								src={not?.Postimage}
								alt=""
							/>
							{console.log(post)}
							<FullPost
								postId={not?.entityID}
								handleLike={likeFunction}
								like={like}
								onClosePostModal={onClosePostModal}
								isPostModalOpen={isPostModalOpen}
								likeCount={likeCount}
								poster={post}
								postuser={user}
								savepost={savepost}
								PostSave={PostSave}
							/>
						</>
					)}

					<p className="hidden xs:block shrink-0 whitespace-nowrap text-right text-sm text-gray-500">
						{timeAgo(not.createdAt)}
					</p>
				</div>
			</>
		);
	};
	return (
		<>
			<div className="flex justify-center gap-8 px-0 sm:px-4">
				<section className="w-full max-w-[600px] min-h-screen border-x border-gray-200 dark:border-gray-800">
					<div>
						<h1 className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-black/90 backdrop-blur px-4 py-3 text-xl font-bold">
							Notifications
						</h1>
						{loading && (
							<div role="status" className="relative">
								<svg
									aria-hidden="true"
									className="mx-auto my-16 block h-10 w-10 animate-spin fill-purple-600 text-gray-200 dark:text-gray-700"
									viewBox="0 0 100 101"
									fill="none"
									xmlns="http://www.w3.org/2000/svg">
									<path
										d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
										fill="currentColor"
									/>
									<path
										d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
										fill="currentFill"
									/>
								</svg>
								<span className="sr-only">Loading...</span>
							</div>
						)}
						{!loading && notify.length < 1 && (
							<>
								<div className="px-6 py-20 text-center">
									<h2 className="text-xl font-bold">No notifications yet</h2>
									<p className="mt-1 text-[15px] text-gray-500">
										Likes, comments and new followers will show up here.
									</p>
								</div>
							</>
						)}

						{todayNotifications.length > 0 && (
							<>
								<div className="border-b border-gray-200 dark:border-gray-800">
									<p className="px-4 pt-4 pb-1 text-[15px] font-bold">Today</p>
									{todayNotifications.map(
										(not) => renderNotification(not) // Function to render individual notification
									)}
								</div>
							</>
						)}

						{thisWeekNotifications.length > 0 && (
							<>
								<div className="border-b border-gray-200 dark:border-gray-800">
									<p className="px-4 pt-4 pb-1 text-[15px] font-bold">This Week</p>
									{thisWeekNotifications.map(
										(not) => renderNotification(not) // Function to render individual notification
									)}
								</div>
							</>
						)}

						{thisMonthNotification.length > 0 && (
							<>
								<div className="border-b border-gray-200 dark:border-gray-800">
									<p className="px-4 pt-4 pb-1 text-[15px] font-bold">This Month</p>
									{thisMonthNotification.map(
										(not) => renderNotification(not) // Function to render individual notification
									)}
								</div>
							</>
						)}

						{earlierNotification.length > 0 && (
							<>
								<div className="border-b border-gray-200 dark:border-gray-800">
									<p className="px-4 pt-4 pb-1 text-[15px] font-bold">Earlier</p>
									{earlierNotification.map(
										(not) => renderNotification(not) // Function to render individual notification
									)}
								</div>
							</>
						)}
					</div>
				</section>
				<Suggesions notfollowers={notfollowers} />
			</div>
		</>
	);
};
export default Notification;
