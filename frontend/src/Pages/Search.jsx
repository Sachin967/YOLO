import { useEffect, useState } from "react";
import { users } from "../config/axios";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@chakra-ui/react";
import { ChatState } from "../Context/ChatProvider";
import { MdClear } from "react-icons/md";
import Suggesions from "../Components/Suggesions";
import { useSelector } from "react-redux";
import { NotFollowers } from "../API/api";
const Search = () => {
	const [search, setSearch] = useState("");
	const { recentSearches, setRecentSearches, notfollowers, setNotfollowers } = ChatState();
	const { userdetails } = useSelector((state) => state.auth);
	const [user, setUser] = useState([]);
	const Navigate = useNavigate();
	const handleInputChange = (e) => {
		setSearch(e.target.value);
		if (e.target.value === "") {
			// Show recent searches when the input is empty
			setRecentSearches([...recentSearches]);
		} else {
			fetchAllUsers();
		}
	};
	const handleUserClick = (u) => {
		const isAlreadyInRecentSearches = recentSearches.some((user) => user._id === u._id);
		// Add clicked user to recent searches
		if (!isAlreadyInRecentSearches) {
			setRecentSearches([u, ...recentSearches]);
		}
		setUser([]);
		// Navigate to user profile
		Navigate(`/${u?.username}`);
	};
	const fetchAllUsers = () => {
		users
			.get(`/usersearch/${search}`)
			.then((res) => {
				if (res.data) {
					setUser(res.data);
				}
			})
			.catch((error) => console.log(error));
	};
	const RemoveUser = (e, u) => {
		e.stopPropagation();
		const updatedsearch = recentSearches.filter((user) => user._id !== u._id);
		setRecentSearches(updatedsearch);
	};

	useEffect(() => {
		NotFollowers(userdetails._id, setNotfollowers);
	}, []);

	return (
		<div className="flex justify-center gap-8 px-0 sm:px-4">
			<section className="w-full max-w-[600px] min-h-screen border-x border-gray-200 dark:border-gray-800">
				<div className="sticky top-0 z-10 relative border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-black/90 backdrop-blur px-4 pt-3 pb-4">
					<h1 className="mb-3 text-xl font-bold">Search</h1>
					<input
						value={search}
						onChange={handleInputChange}
						type="text"
						className="w-full rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-zinc-900 py-2.5 pl-11 pr-4 text-[15px] outline-none focus:border-purple-400"
						placeholder="Search"
					/>
					<svg
						aria-label="Search"
						className="pointer-events-none absolute bottom-[26px] left-8 text-gray-500"
						fill="currentColor"
						height="18"
						role="img"
						viewBox="0 0 24 24"
						width="18">
						<title>Search</title>
						<path
							d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z"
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
							x1="16.511"
							x2="22"
							y1="16.511"
							y2="22"></line>
					</svg>
				</div>
				{recentSearches.length > 0 && (
					<div className="flex items-center px-4 pt-4 pb-1">
						<h2 className="text-[17px] font-bold">Recent</h2>
						<div className="ml-auto">
							<h1
								onClick={() => {
									setUser([]);
									setRecentSearches([]);
								}}
								className="cursor-pointer text-sm font-semibold text-purple-600 hover:underline">
								Clear All
							</h1>
						</div>
					</div>
				)}
				<div>
					{user &&
						user.map((u) => (
							<div
								key={u?._id}
								onClick={() => handleUserClick(u)}
								className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-950">
								<Avatar size="md" name={u?.name} src={u?.propic?.url}></Avatar>
								<div className="min-w-0 flex-1 leading-tight">
									<p className="truncate text-[15px] font-semibold">{u?.name}</p>
									<p className="truncate text-sm text-gray-500">@{u?.username}</p>
								</div>
							</div>
						))}
					{user?.length === 0 && search !== "" && (
						<div className="px-6 py-16 text-center">
							<p className="text-[15px] text-gray-500">No matching people</p>
						</div>
					)}
					{user?.length === 0 && search === "" && (
						<>
							{recentSearches.length == 0 && (
								<div className="px-6 py-16 text-center">
									<p className="text-[15px] text-gray-500">Search for people by name or username.</p>
								</div>
							)}
							<div>
								{recentSearches.map((recentUser) => (
									<>
										<div
											key={recentUser?._id}
											onClick={() => handleUserClick(recentUser)}
											className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-950">
											<Avatar
												size="md"
												name={recentUser?.name}
												src={recentUser?.propic?.url}></Avatar>
											<div className="min-w-0 flex-1 leading-tight">
												<p className="truncate text-[15px] font-semibold">{recentUser?.name}</p>
												<p className="truncate text-sm text-gray-500">
													@{recentUser?.username}
												</p>
											</div>
											<button
												onClick={(e) => RemoveUser(e, recentUser)}
												className="rounded-full p-1.5 text-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900">
												<MdClear />
											</button>
										</div>
									</>
								))}
							</div>
						</>
					)}{" "}
				</div>
			</section>
			<Suggesions notfollowers={notfollowers} />
		</div>
	);
};
export default Search;
