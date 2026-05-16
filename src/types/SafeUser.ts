import type { User } from "../generated/prisma/client.js";

type SafeUser = Omit<User, "passwordHash" | "invitationId" | "isActive">;

export type { SafeUser };