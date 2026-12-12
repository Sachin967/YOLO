const reportingReasons = [
	{ value: 1, label: "It's a spam" },
	{ value: 2, label: "Nudity or sexual activity" },
	{ value: 3, label: "Hate speech or symbols" },
	{ value: 4, label: "Violence or dangerous organization" },
	{ value: 5, label: "Safe of illegal or regulated goods" },
	{ value: 6, label: "Bullying or harrassment" },
	{ value: 7, label: "Scam or frauds" },
	{ value: 8, label: "False information" },
	{ value: 9, label: "Suicide or self injury" },
	{ value: 10, label: "I just don't like it" }
];

const reportUser = [
	{ value: 1, label: "It's posting content that shouldn't be on yolo" },
	{ value: 2, label: "It's pretending to be someone else" },
	{ value: 3, label: "It maybe under the age of 13" }
];

export const MESSENDPOINT = import.meta.env.VITE_MESSAGING_SOCKET_URL || "http://localhost:8000/messaging";

export const NOTENDPOINT = import.meta.env.VITE_NOTIFICATION_SOCKET_URL || "http://localhost:9000/notification";

export const dayOptions = Array.from({ length: 31 }, (_, i) => i + 1);

export const monthOptions = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];

export const genderOptions = ["Male", "Female", "Other"];

const currentYear = new Date().getFullYear() - 10;
export const yearOptions = Array.from({ length: currentYear - 1930 + 1 }, (_, i) => currentYear - i);

export { reportingReasons, reportUser };

// Service URLs come from Vite env vars (see frontend/.env.example); defaults are for local development.
const env = import.meta.env;
const USER_SERVICE = env.VITE_USER_SERVICE_URL || "http://localhost:7100/api/users";
const POST_SERVICE = env.VITE_POST_SERVICE_URL || "http://localhost:7000/api/posts";
const MESSAGE_SERVICE = env.VITE_MESSAGE_SERVICE_URL || "http://localhost:8000/api/messaging";
const NOTIFICATION_SERVICE = env.VITE_NOTIFICATION_SERVICE_URL || "http://localhost:9000/api/notification";
const ADMIN_SERVICE = env.VITE_ADMIN_SERVICE_URL || "http://localhost:7300/api/admin";
const MAPBOX = "https://api.mapbox.com/geocoding/v5/mapbox.places";
export { USER_SERVICE, POST_SERVICE, MESSAGE_SERVICE, NOTIFICATION_SERVICE, ADMIN_SERVICE, MAPBOX };
