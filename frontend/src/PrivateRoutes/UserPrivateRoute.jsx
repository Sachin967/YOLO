import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux/es/hooks/useSelector";
import SideBar from "../Components/SideBar.jsx";

// App shell: sidebar (bottom bar on phones, icon rail on tablets, full on desktop) + page content.
const UserPrivateRoute = () => {
	const { Userisloggedin, userdetails } = useSelector((state) => state.auth);
	return Userisloggedin ? (
		<div className="min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-100">
			<SideBar userinfo={userdetails} />
			<main className="min-h-screen pb-16 sm:pb-0 sm:pl-[76px] lg:pl-[260px]">
				<Outlet />
			</main>
		</div>
	) : (
		<Navigate to="/login" replace />
	);
};
export default UserPrivateRoute;
