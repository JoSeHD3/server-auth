import type { User } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { hashPassword } from "../../lib/hashPassword.js";
import { CredentialsBody } from "./auth.validator.js";

const register = async (data: CredentialsBody, token: string): Promise<User> => {
    const invitation = await prisma.invitation.findFirst({
        where: {
            token,
            usedAt: null,
            expiresAt: {
                gte: new Date(),
            },
        },
    });

    if (!invitation) {
        throw new Error("Invalid invitation token.");
    }

    const passwordHash = await hashPassword(data.password);

    return await prisma.$transaction(async (t) => {
        const user = await t.user.create({
            data: {
                email: data.email,
                passwordHash,
                name: invitation.name,
                surname: invitation.surname,
                age: invitation.age,
                invitationId: invitation.id,
            },
        });

        await t.invitation.update({
            where: {
                token,
            },
            data: {
                usedAt: new Date(),
            },
        });

        return user;
    });
};

export { register };