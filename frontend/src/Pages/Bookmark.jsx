import { Avatar, Box, Flex, Heading, Image, Text } from "@chakra-ui/react";
import { users } from "../config/axios";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import CommentModal from "../Components/Modals/CommentModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpFromBracket } from "@fortawesome/free-solid-svg-icons";
import { ImBookmark } from "react-icons/im";
import { GrBookmark } from "react-icons/gr";
import { NotFollowers, SavePost, fetchSavedPost } from "../API/api";
import { ChatState } from "../Context/ChatProvider";
import { Link } from "react-router-dom";
import Suggesions from "../Components/Suggesions";
const Bookmark = () => {
	const [saved, setSaved] = useState(false);
	const { savedpost, setSavedPost, notfollowers, setNotfollowers } = ChatState();
	const { userdetails } = useSelector((state) => state.auth);
	useEffect(() => {
		fetchSavedPost(setSavedPost, userdetails._id);
		NotFollowers(userdetails._id, setNotfollowers);
	}, []);
	const id = userdetails._id;

	const PostSave = async (postId) => {
		try {
			const fetchedPosts = await SavePost({ postId, id });
			setSaved(fetchedPosts);
			fetchSavedPost(setSavedPost, userdetails._id);
		} catch (error) {
			console.log(error);
		}
	};

	return (
		<div className="flex justify-center gap-8 px-0 sm:px-4">
			<section className="w-full max-w-[600px] min-h-screen border-x border-gray-200 dark:border-gray-800">
				<h1 className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-black/90 backdrop-blur px-4 py-3 text-xl font-bold">
					Bookmarks
				</h1>
				{savedpost?.map((post) => (
					<article
						key={post?._id}
						className="flex gap-3 border-b border-gray-200 dark:border-gray-800 px-4 py-4">
						<Link to={`/${post.userDetail.username}`} className="shrink-0">
							<Avatar size="md" name={post?.userDetail?.name} src={post?.userDetail?.propic?.url} />
						</Link>
						<div className="min-w-0 flex-1">
							<div className="flex items-start gap-2">
								<Link to={`/${post.userDetail.username}`} className="min-w-0 flex-1 leading-tight">
									<span className="truncate text-[15px] font-semibold hover:underline">
										{post?.userDetail?.name}
									</span>{" "}
									<span className="truncate text-[15px] text-gray-500">
										@{post.userDetail.username}
									</span>
								</Link>
								<button
									onClick={() => PostSave(post?._id)}
									aria-label="Remove bookmark"
									className="rounded-full p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950">
									<ImBookmark className="h-4 w-4" />
								</button>
							</div>
							{post?.textmedia && <p className="mt-1 text-[15px] leading-relaxed">{post?.textmedia}</p>}
							{post?.media && (
								<img
									className="mt-3 w-full max-h-[560px] rounded-2xl border border-gray-200 dark:border-gray-800 object-cover"
									src={post?.media}
									alt={post?.textmedia || "Saved post"}
								/>
							)}
						</div>
					</article>
				))}
				{savedpost.length < 1 && (
					<div className="px-6 py-20 text-center">
						<h2 className="text-2xl font-bold">Save posts for later</h2>
						<p className="mt-2 text-[15px] text-gray-500">
							Bookmark posts to easily find them again in the future.
						</p>
					</div>
				)}
			</section>
			<Suggesions notfollowers={notfollowers} />
		</div>
	);
};
export default Bookmark;
