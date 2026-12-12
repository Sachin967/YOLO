import {
	Avatar,
	Heading,
	Modal,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalHeader,
	ModalOverlay,
	Popover,
	PopoverArrow,
	PopoverCloseButton,
	PopoverContent,
	PopoverTrigger,
	Text,
	useDisclosure
} from "@chakra-ui/react";
import EmojiPicker from "emoji-picker-react";
import { modalTheme } from "../config/ChakraModalconfig";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark, faEllipsis, faFaceSurprise, faHeart, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { posts, users } from "../config/axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useCustomToast from "../config/toast";
import { Link, useNavigate } from "react-router-dom";
import OptionModal from "./Modals/OptionModal";
import { AuthActions } from "../store/Authslice";
import { Error403 } from "../Commonfunctions";
import { ImBookmark } from "react-icons/im";
import { GrBookmark } from "react-icons/gr";
import { CommentDeleteModal } from "./Modals/CommentDeleteModal";

const FullPost = ({
	likeCount,
	savepost,
	PostSave,
	postId,
	handleLike,
	like,
	onClosePostModal,
	isPostModalOpen,
	poster,
	postuser
}) => {
	const { isOpen: isBasicOpen, onOpen: onBasicOpen, onClose: onBasicClose } = useDisclosure();
	const showToast = useCustomToast();
	const [com, setCom] = useState("");
	const { isOpen: isAlertOpen, onOpen: onAlertOpen, onClose: onAlertClose } = useDisclosure();
	const [emojishow, setEmojishow] = useState(false);
	const { userdetails } = useSelector((state) => state.auth);
	const usrname = userdetails.username;
	const [post, setPosts] = useState([]);
	const [specificPost, setSpecificPost] = useState([]);
	const [userData, setUserData] = useState(null);
	const [replyText, setReplyText] = useState("");
	const dispatch = useDispatch();
	const Navigate = useNavigate();
	const [comments, setComment] = useState([]);
	const [commentId, setCommentId] = useState("");
	const SinglePostDetails = async () => {
		try {
			const response = await posts.post("/postdetails", { postId });
			const { post, usernames } = response.data.response;
			const username = usernames.join(",");
			const user = await users.get(`/usersget/${username}`);
			const userData = user.data.map((u) => {
				const { _id, ...datawithoutid } = u;
				return datawithoutid;
			});
			// Match user data for each post based on user IDs
			const commentWithUserData = await Promise.all(
				post.comments.map(async (comment) => {
					const userDetail = userData.find((user) => {
						return user?.username.toLowerCase() === comment?.username.toLowerCase();
					});
					return { ...comment, ...userDetail };
				})
			);

			setComment(commentWithUserData);
		} catch (error) {
			if (error.response && error.response.status === 403) {
				// Handle 403 Forbidden error
				Error403(error, showToast, dispatch, Navigate);
			} else {
				console.error("Error:", error);
			}
		}
	};

	const FetchPosts = () => {
		posts
			.get(`/fetchUserPosts/${userdetails._id}`)
			.then((res) => {
				if (res.data) {
					setPosts(res.data);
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
		SinglePostDetails();
		FetchPosts();
	}, [likeCount]);
	const containsPostId = post.some((p) => p._id === postId);
	useEffect(() => {
		const specificpost = post.find((p) => p._id === postId);

		setSpecificPost(specificpost);
		extractUserData();
	}, [postId, post, postuser]);

	const extractUserData = async () => {
		if (typeof postuser === "function") {
			try {
				console.log("b");
				const resolvedUserData = await postuser();
				setUserData(resolvedUserData);
			} catch (error) {
				console.error("Error fetching user data:", error);
				setUserData(null);
			}
		} else if (postuser instanceof Promise) {
			console.log("a");
			const resolvedUserData = await postuser;
			setUserData(resolvedUserData);
			try {
				const resolvedUserData = await postuser;
				setUserData(resolvedUserData);
			} catch (error) {
				console.error("Error fetching user data:", error);
				setUserData(null);
			}
		} else if (typeof postuser === "object" && postuser !== null) {
			setUserData(postuser);
		} else {
			setUserData(null);
		}
	};

	const openEmoji = () => {
		setEmojishow((prevEmojiShow) => !prevEmojiShow);
	};
	const addEmoji = (selectedEmoji) => {
		setCom((prevText) => prevText + selectedEmoji.emoji);
	};
	const handleComment = () => {
		const data = {
			content: com,
			username: usrname,
			postId: postId
		};
		posts
			.post("/addcomment", data)
			.then((res) => {
				if (res.data.status) {
					setCom("");
					SinglePostDetails();
					showToast("success", "Comment added");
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
	const ReplyComment = (id) => {
		console.log(id);
		console.log(replyText);
		console.log(usrname);
		try {
			posts
				.post("/commentreply", { commentId: id, replyText, username: usrname })
				.then((res) => {
					if (res.data) {
						SinglePostDetails();
						setReplyText("");
						showToast("success", "Replied");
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
		} catch (error) {}
	};
	const formatDate = (dateString) => {
		const options = {
			day: "2-digit",
			month: "short",
			year: "numeric",
			timeZone: "Asia/Kolkata" // Set the Indian time zone
		};
		const formattedDate = new Date(dateString).toLocaleDateString("en-US", options);
		return formattedDate;
	};
	const handleClick = (coId) => {
		console.log(coId);
		onAlertOpen();
		setCommentId(coId);
	};
	return (
		<div>
			<Modal
				motionPreset="scale"
				onClose={onClosePostModal}
				size={{ base: "full", md: "6xl" }}
				isCentered
				isOpen={isPostModalOpen}>
				<ModalOverlay bg="rgba(0, 0, 0, 0.75)" />
				<ModalContent className="!m-0 md:!m-4 overflow-hidden md:!rounded-2xl !bg-white dark:!bg-zinc-950 !text-gray-900 dark:!text-gray-100">
					<ModalCloseButton className="!z-20 !rounded-full !bg-black/50 !text-white hover:!bg-black/70" />
					<ModalBody className="!p-0">
						<div className="flex h-[100dvh] flex-col md:h-[min(88vh,820px)] md:flex-row">
							{/* Image */}
							<div className="flex shrink-0 items-center justify-center bg-black md:min-w-0 md:flex-1">
								<img
									className="max-h-[45vh] w-full object-contain md:h-full md:max-h-none"
									src={poster?.media}
									alt={specificPost?.textmedia || poster?.textmedia || "Post"}
								/>
							</div>

							{/* Details panel */}
							<div className="flex min-h-0 flex-1 flex-col border-gray-200 dark:border-zinc-800 md:w-[400px] md:flex-none md:border-l">
								<div className="flex items-center gap-3 border-b border-gray-200 dark:border-zinc-800 px-4 py-3 pr-14">
									<Link to={`/${userData?.username}`} onClick={onClosePostModal} className="shrink-0">
										<Avatar
											size="sm"
											name={userData?.name || userData?.username}
											src={userData?.propic?.url}
										/>
									</Link>
									<div className="min-w-0 flex-1 leading-tight">
										<Link
											to={`/${userData?.username}`}
											onClick={onClosePostModal}
											className="block truncate text-[15px] font-semibold hover:underline">
											{userData?.name || userData?.username}
										</Link>
										{(specificPost?.location || poster?.location) && (
											<p className="truncate text-sm text-gray-500">
												{specificPost?.location || poster?.location}
											</p>
										)}
									</div>
									<button
										onClick={onBasicOpen}
										aria-label="Post options"
										className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800">
										<FontAwesomeIcon icon={faEllipsis} />
									</button>
								</div>

								<div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
									{(specificPost?.textmedia || poster?.textmedia) && (
										<div className="flex gap-3 pb-4">
											<Avatar
												size="sm"
												name={userData?.name || userData?.username}
												src={userData?.propic?.url}
												className="shrink-0"
											/>
											<p className="text-[15px] leading-relaxed">
												<span className="font-semibold">{userData?.username}</span>{" "}
												{specificPost?.textmedia || poster?.textmedia}
											</p>
										</div>
									)}
									{comments.length === 0 && (
										<p className="py-8 text-center text-sm text-gray-500">
											No comments yet. Start the conversation.
										</p>
									)}
									{comments.length > 0 &&
										comments?.map((comment) => (
											<div key={comment._id} className="flex gap-3 py-2.5">
												<Link
													to={`/${comment?.username}`}
													onClick={onClosePostModal}
													className="shrink-0">
													<Avatar size="sm" name={comment?.name} src={comment?.propic?.url} />
												</Link>
												<div className="min-w-0 flex-1">
													<p className="text-[15px] leading-snug">
														<Link
															to={`/${comment?.username}`}
															onClick={onClosePostModal}
															className="font-semibold hover:underline">
															{comment?.name}
														</Link>{" "}
														<span className="break-words">{comment?.content}</span>
													</p>
													<div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
														<span>{formatDate(comment?.createdAt)}</span>
														<Popover placement="bottom-start">
															<PopoverTrigger>
																<button className="font-semibold hover:text-gray-900 dark:hover:text-white">
																	Reply
																</button>
															</PopoverTrigger>
															<PopoverContent className="!rounded-xl !border-gray-200 dark:!border-zinc-700 dark:!bg-zinc-900 p-3">
																<PopoverArrow />
																<PopoverCloseButton />
																<textarea
																	value={replyText}
																	className="mt-4 w-full rounded-lg border border-gray-200 dark:border-zinc-700 bg-transparent p-2 text-sm outline-none focus:border-purple-400"
																	rows={3}
																	onChange={(e) => setReplyText(e.target.value)}
																	placeholder={`Reply to @${comment?.username}`}
																/>
																<button
																	onClick={() => ReplyComment(comment._id)}
																	className="mt-2 self-end rounded-full bg-purple-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-purple-700">
																	Reply
																</button>
															</PopoverContent>
														</Popover>
														<button
															onClick={() => handleClick(comment._id)}
															aria-label="Comment options"
															className="hover:text-gray-900 dark:hover:text-white">
															<FontAwesomeIcon icon={faEllipsis} />
														</button>
													</div>
													{comment?.replies?.length > 0 && (
														<div className="mt-2 space-y-2 border-l-2 border-gray-200 dark:border-zinc-800 pl-3">
															{comment.replies.map((reply, index) => (
																<p key={index} className="text-sm leading-snug">
																	<Link
																		to={`/${reply?.username}`}
																		onClick={onClosePostModal}
																		className="font-semibold hover:underline">
																		{reply?.username}
																	</Link>{" "}
																	{reply?.replyText}
																</p>
															))}
														</div>
													)}
												</div>
											</div>
										))}
									<CommentDeleteModal
										comments={comments}
										setComment={setComment}
										commentId={commentId}
										containsPostId={containsPostId}
										onClose={onAlertClose}
										isOpen={isAlertOpen}
									/>
								</div>

								<div className="border-t border-gray-200 dark:border-zinc-800">
									<div className="flex items-center justify-between px-2 pt-1">
										<button
											onClick={() => handleLike(postId)}
											aria-label={like ? "Unlike" : "Like"}
											className={`flex items-center gap-2 rounded-full p-2 transition-colors hover:bg-red-50 dark:hover:bg-red-950 ${like ? "text-red-600" : "text-gray-700 dark:text-gray-300"}`}>
											<FontAwesomeIcon icon={faHeart} className="text-[22px]" />
											<span className="text-sm font-semibold tabular-nums">
												{likeCount > 0 ? likeCount : ""}
											</span>
										</button>
										<button
											onClick={() => PostSave(postId)}
											aria-label={savepost ? "Remove bookmark" : "Bookmark"}
											className={`rounded-full p-2.5 hover:bg-purple-50 dark:hover:bg-purple-950 ${savepost ? "text-purple-600" : "text-gray-700 dark:text-gray-300"}`}>
											{savepost ? (
												<ImBookmark className="h-5 w-5" />
											) : (
												<GrBookmark className="h-5 w-5" />
											)}
										</button>
									</div>
									<div className="relative flex items-center gap-2 px-3 pb-3 pt-1">
										{emojishow && (
											<div className="absolute bottom-14 left-2 z-20">
												<EmojiPicker onEmojiClick={addEmoji} />
											</div>
										)}
										<button
											onClick={openEmoji}
											aria-label="Add emoji"
											className="rounded-full p-1.5 text-gray-500 hover:text-purple-600">
											<FontAwesomeIcon icon={faFaceSurprise} className="text-xl" />
										</button>
										<input
											className="min-w-0 flex-1 rounded-full border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 px-4 py-2 text-[15px] outline-none focus:border-purple-400"
											type="text"
											placeholder="Add a comment…"
											value={com}
											onChange={(e) => setCom(e.target.value)}
											onKeyDown={(e) => e.key === "Enter" && com.trim() && handleComment()}
										/>
										<button
											onClick={handleComment}
											disabled={!com.trim()}
											className="px-2 text-[15px] font-semibold text-purple-600 disabled:text-gray-400">
											Post
										</button>
									</div>
								</div>
							</div>
						</div>
					</ModalBody>
				</ModalContent>
			</Modal>
			<OptionModal
				isOpen={isBasicOpen}
				postId={postId}
				onClosePostModal={onClosePostModal}
				onClose={onBasicClose}
				containsPostId={containsPostId}
				specificPost={specificPost}
				setSpecificPost={setSpecificPost}
				setPosts={setPosts}
				username={postuser?.username}
				image={poster?.media}
				FetchPosts={FetchPosts}
			/>
		</div>
	);
};
export default FullPost;
