import { Avatar } from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { NotFollowers, handleLogout } from "../API/api";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { ChatState } from "../Context/ChatProvider";

const Suggesions = ({}) => {
	const { notfollowers, setNotfollowers } = ChatState();
	const { userdetails } = useSelector((state) => state.auth);
	useEffect(() => {
		NotFollowers(userdetails._id, setNotfollowers);
	}, []);
	const dispatch = useDispatch();
	const Navigate = useNavigate();
	return (
		<aside className="hidden min-[1280px]:block w-[320px] shrink-0">
			<div className="sticky top-0 pt-4">
				<div className="flex items-center gap-3 rounded-2xl px-3 py-2">
					<Avatar size="md" name={userdetails?.name} src={userdetails?.propic?.url} />
					<div className="min-w-0 flex-1 leading-tight">
						<p className="truncate text-[15px] font-semibold">{userdetails?.name}</p>
						<p className="truncate text-sm text-gray-500">@{userdetails?.username}</p>
					</div>
					<button
						onClick={() => handleLogout(dispatch, Navigate)}
						className="text-sm font-medium text-red-600 hover:underline">
						Log out
					</button>
				</div>
				{notfollowers.length > 0 && (
					<div className="mt-4 rounded-2xl border border-gray-200 dark:border-gray-800 py-3">
						<h2 className="px-4 pb-2 text-[17px] font-bold">Suggested for you</h2>
						{notfollowers.slice(0, 5).map((user) => (
							<div
								key={user._id}
								className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-900">
								<Link to={`/${user?.username}`} className="shrink-0">
									<Avatar size="sm" name={user?.name} src={user?.propic?.url} />
								</Link>
								<Link to={`/${user?.username}`} className="min-w-0 flex-1 leading-tight">
									<p className="truncate text-[15px] font-semibold">{user?.name}</p>
									<p className="truncate text-sm text-gray-500">@{user?.username}</p>
								</Link>
								<Link
									to={`/${user?.username}`}
									className="rounded-full bg-gray-900 dark:bg-white px-4 py-1.5 text-sm font-semibold text-white dark:text-black hover:opacity-90">
									Follow
								</Link>
							</div>
						))}
					</div>
				)}
			</div>
		</aside>
	);
};
export default Suggesions;
