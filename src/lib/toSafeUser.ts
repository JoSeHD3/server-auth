import { User } from "../generated/prisma/client.js";
import { SafeUser } from "../types/SafeUser.js";

const toSafeUser = (user: User): SafeUser => {
	const { passwordHash, invitationId, isActive, ...safeUser } = user;

	return safeUser;
};

export { toSafeUser };