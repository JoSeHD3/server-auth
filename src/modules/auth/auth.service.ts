import type { User } from "../../generated/prisma/client.js";
import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../lib/prisma.js";
import { comparePassword, hashPassword } from "../../lib/hashPassword.js";
import { CredentialsBody } from "./auth.validator.js";
import { jwtGenerator, verifyCookies } from "../../lib/jwtGenerator.js";
import { SafeUser } from "../../types/SafeUser.js";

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
        throw new AppError("Invalid invitation token.", 422);
    }

    const { password, email } = data;
    const { name, surname, age, id: invitationId } = invitation;

    const passwordHash = await hashPassword(password);

    return await prisma.$transaction(async (t) => {
        const user = await t.user.create({
            data: {
                email,
                passwordHash,
                name,
                surname,
                age,
                invitationId,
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


const login = async (data: CredentialsBody): Promise<{ user: User; token: string }> => {
    const { email, password } = data;

    const user = await prisma.user.findFirst({
        where: {
            email,
            isActive: true,
        },
    });

    if (!user) {
        throw new AppError("Invalid credentials", 401);
    }

    const isPassowrdValid = await comparePassword(password, user.passwordHash);

    if (!isPassowrdValid) {
        throw new AppError("Invalid credentials", 401);
    }

    const token = jwtGenerator({ id: user.id });

    return { user, token };
};

const me = async (token: string): Promise<{id: string}> => {
    return await verifyCookies(token);
}


export { register, login, me };