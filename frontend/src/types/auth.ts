export type TUser = {
	id: string;
	email: string;
	roles: string[];
};

export type TAuthResponse = {
	token: string;
	user: TUser;
};

export type TApiError = {
	message: string;
};
