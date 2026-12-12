import { Flex, Avatar, Box, Heading, Text, Image } from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpFromBracket, faBookmark } from "@fortawesome/free-solid-svg-icons";
import { faHeart, faComment } from "@fortawesome/free-solid-svg-icons";
import { posts, users } from "../config/axios";
import { useState, useEffect } from "react";
import { useDisclosure } from "@chakra-ui/react";
import { Link, useNavigate } from "react-router-dom";
import FullPost from "./FullPost";
import useCustomToast from "../config/toast";
import CommentModal from "./Modals/CommentModal";
import { CiHeart } from "react-icons/ci";
import { GrBookmark } from "react-icons/gr";
import { ImBookmark } from "react-icons/im";
import { SavePost, fetchLikedPost, fetchSavedPost, handleLike } from "../API/api";
import { ChatState } from "../Context/ChatProvider";
import ShareModal from "./Modals/ShareModal";
import Suggesions from "./Suggesions";
const PostView = ({ post, ShowPosts, fetchData }) => {
	const [like, setLiked] = useState(false);
	const [likeCount, setLikeCount] = useState();
	const [savepost, setSavePost] = useState(false);
	const showToast = useCustomToast();
	const dispatch = useDispatch();
	const Navigate = useNavigate();

	const { isOpen: isCommentModalOpen, onOpen: onCommentModal, onClose: onCloseCommentModal } = useDisclosure();
	const { isOpen: isPostModalOpen, onOpen: onOpenPostModal, onClose: onClosePostModal } = useDisclosure();
	const { isOpen: isShareOpen, onOpen: onShareOpen, onClose: onShareClose } = useDisclosure();
	const { media, textmedia, _id, likes, comments } = post;
	const { name, username, propic } = post?.userDetails || {};
	const { userdetails } = useSelector((state) => state.auth);
	const id = userdetails._id;
	const { savedpost, setSavedPost } = ChatState();
	const handleCommentClick = () => {
		onCommentModal();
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

	const likeFunction = (_id) => {
		handleLike(id, _id, setLikeCount, setLiked, fetchLikedPost, showToast, dispatch, Navigate);
	};

	useEffect(() => {
		fetchLikedPost(id, post._id, setLiked);
	}, [post._id, id, setLiked]);

	const handleClick = () => {
		onOpenPostModal();
	};
	const iconBtn = "flex items-center gap-1.5 rounded-full p-2 transition-colors";
	return (
		<>
			<article className="flex gap-3 border-b border-gray-200 dark:border-gray-800 px-4 py-4">
				<Link to={`/${username}`} className="shrink-0">
					<Avatar size="md" src={propic?.url} name={name} />
				</Link>
				<div className="min-w-0 flex-1">
					<div className="flex items-baseline gap-1.5 min-w-0">
						<Link to={`/${username}`} className="truncate text-[15px] font-semibold hover:underline">
							{name}
						</Link>
						<Link to={`/${username}`} className="truncate text-[15px] text-gray-500">
							@{username}
						</Link>
						{post?.location && (
							<span className="hidden xs:inline truncate text-sm text-gray-500">· {post.location}</span>
						)}
					</div>
					{textmedia && (
						<p className="mt-1 whitespace-pre-line break-words text-[15px] leading-relaxed">{textmedia}</p>
					)}
					{media && (
						<img
							onClick={handleClick}
							src={media}
							alt={textmedia || `Post by ${name}`}
							className="mt-3 w-full max-h-[560px] cursor-pointer rounded-2xl border border-gray-200 dark:border-gray-800 object-cover"
						/>
					)}
					<div className="mt-2 -ml-2 flex max-w-[420px] items-center justify-between text-gray-600 dark:text-gray-400">
						<button
							onClick={() => likeFunction(_id)}
							aria-label={like ? "Unlike" : "Like"}
							className={`${iconBtn} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 ${like ? "text-red-600" : ""}`}>
							{like ? (
								<FontAwesomeIcon icon={faHeart} className="text-[20px]" />
							) : (
								<CiHeart className="text-[24px]" />
							)}
							<span className="text-sm tabular-nums">{likeCount ?? likes?.length ?? 0}</span>
						</button>
						<button
							onClick={handleCommentClick}
							aria-label="Comments"
							className={`${iconBtn} hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950`}>
							<FontAwesomeIcon icon={faComment} className="text-[19px]" />
							<span className="text-sm tabular-nums">{comments?.length || 0}</span>
						</button>
						<button
							onClick={onShareOpen}
							aria-label="Share"
							className={`${iconBtn} hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-950`}>
							<FontAwesomeIcon icon={faArrowUpFromBracket} className="text-[18px]" />
						</button>
						<button
							onClick={() => PostSave(_id)}
							aria-label={savepost ? "Remove bookmark" : "Bookmark"}
							className={`${iconBtn} hover:bg-purple-50 hover:text-purple-600 dark:hover:bg-purple-950 ${savepost ? "text-purple-600" : ""}`}>
							{savepost ? <ImBookmark className="text-[18px]" /> : <GrBookmark className="text-[18px]" />}
						</button>
					</div>
				</div>
				<ShareModal post={post} isOpen={isShareOpen} onClose={onShareClose} />
			</article>

			<CommentModal
				fetchData={fetchData}
				ShowPosts={ShowPosts}
				PostUserdetails={post?.userDetails}
				isCommentModalOpen={isCommentModalOpen}
				onCloseCommentModal={onCloseCommentModal}
				post={post}
			/>
			<FullPost
				postId={_id}
				handleLike={likeFunction}
				like={like}
				onClosePostModal={onClosePostModal}
				isPostModalOpen={isPostModalOpen}
				likeCount={likeCount}
				poster={post}
				postuser={post?.userDetails}
				savepost={savepost}
				PostSave={PostSave}
			/>
		</>
	);
};
export default PostView;
