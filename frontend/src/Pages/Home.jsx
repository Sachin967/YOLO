import PostView from "../Components/PostView";
import { useEffect, useState } from "react";
import { posts, users } from "../config/axios";
import useCustomToast from "../config/toast";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Error403 } from "../Commonfunctions";
import InfiniteScroll from "react-infinite-scroll-component";
import Suggesions from "../Components/Suggesions";
const Home = () => {
	const [loading, setLoading] = useState(true);
	const [postsData, setPostsData] = useState([]);
	const showToast = useCustomToast();
	const dispatch = useDispatch();
	const Navigate = useNavigate();
	const [page, setPage] = useState(1);

	useEffect(() => {
		setTimeout(() => {
			ShowPosts();
		}, 100);
	}, []);

	const ShowPosts = async () => {
		try {
			const response = await posts.get(`/seeposts?page=${page}&limit=5`);
			if (response) {
				setLoading(false);
			}
			const { posts: fetchedPosts } = response.data;
			const userIds = fetchedPosts.map((post) => post.userId);
			const str = userIds.join(",");
			const usrs = await users.get(`/getusers/${str}`);
			const userData = usrs.data;
			// Match user data for each post based on user IDs
			const postsWithUserData = fetchedPosts.map((post) => {
				const userDetail = userData.find((user) => user._id === post.userId);
				return { ...post, userDetails: userDetail };
			});
			setPostsData(postsWithUserData);
		} catch (error) {
			if (error?.response && error.response.status === 403) {
				// Handle 403 Forbidden error
				Error403(error, showToast, dispatch, Navigate);
			} else {
				console.error("Error:", error);
			}
		}
	};

	const fetchData = async () => {
		const nextPage = page + 1;
		try {
			const response = await posts.get(`/seeposts?page=${nextPage}&limit=5`);
			const { posts: fetchedPosts } = response.data;
			const userIds = fetchedPosts.map((post) => post.userId);
			const str = userIds.join(",");
			const usrs = await users.get(`/getusers/${str}`);
			const userData = usrs.data;
			const postsWithUserData = fetchedPosts.map((post) => {
				const userDetail = userData.find((user) => user._id === post.userId);
				return { ...post, userDetails: userDetail };
			});
			setPostsData([...postsData, ...postsWithUserData]);
			setPage(nextPage);
		} catch (error) {
			if (error?.response && error.response.status === 403) {
				Error403(error, showToast, dispatch, Navigate);
			} else {
				console.error("Error:", error);
			}
		}
	};

	return (
		<div className="flex justify-center gap-8 px-0 sm:px-4">
			<section className="w-full max-w-[600px] min-h-screen border-x border-gray-200 dark:border-gray-800">
				<h1 className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-black/90 backdrop-blur px-4 py-3 text-xl font-bold">
					Home
				</h1>
				{loading && <span className="loaders"></span>}
				{postsData.map((post) => (
					<PostView key={post._id} post={post} fetchData={fetchData} ShowPosts={ShowPosts} />
				))}
				<InfiniteScroll
					dataLength={postsData.length}
					next={fetchData}
					hasMore={true}
					loader={<p className="py-6 text-center text-sm text-gray-500">Loading…</p>}
				/>
			</section>
			<Suggesions />
		</div>
	);
};
export default Home;
