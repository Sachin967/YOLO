import React from "react";
import { Link, Route, Routes } from "react-router-dom";

import { useLocation } from "react-router-dom";
import ChangePassword from "../Components/ChangePassword";
import AccountPrivacy from "../Components/AccountPrivacy";
import DeactivateAccount from "../Components/DeactivateAccount";

const Settings = () => {
	const location = useLocation();
	const isChangePassword = location.pathname.endsWith("/change-password");
	const isAccountPrivacy = location.pathname.endsWith("/account-privacy");
	const isDeactivateAccount = location.pathname.endsWith("/deactivate-account");

	return (
		<div className="flex min-h-screen flex-col md:flex-row">
			<nav className="w-full md:w-[320px] shrink-0 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800">
				<h1 className="px-4 pt-4 pb-2 text-xl font-bold">Settings</h1>
				<div className="flex md:flex-col overflow-x-auto">
					{[
						["/settings/change-password", "Change password", isChangePassword],
						["/settings/account-privacy", "Account privacy", isAccountPrivacy],
						["/settings/deactivate-account", "Deactivate account", isDeactivateAccount]
					].map(([to, label, active]) => (
						<Link
							key={to}
							to={to}
							className={`whitespace-nowrap px-4 py-3 text-[15px] hover:bg-gray-50 dark:hover:bg-gray-950 ${
								active
									? "font-semibold border-b-2 md:border-b-0 md:border-r-2 border-purple-600"
									: "text-gray-600 dark:text-gray-400"
							}`}>
							{label}
						</Link>
					))}
				</div>
			</nav>
			<div className="min-w-0 flex-1 p-4 sm:p-6">
				{isChangePassword && <ChangePassword />}
				{isAccountPrivacy && <AccountPrivacy />}
				{isDeactivateAccount && <DeactivateAccount />}
			</div>
		</div>
	);
};

export default Settings;
