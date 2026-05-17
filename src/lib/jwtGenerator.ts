import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError.js";
import { SafeUser } from "../types/SafeUser.js";
import { toSafeUser } from "./toSafeUser.js";
import { User } from "../generated/prisma/client.js";

const jwtGenerator = (payload: object): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new AppError("JWT secret is not defined in env.", 500);
    }

    const token = jwt.sign(payload, secret, {
        expiresIn: "7d",
    });

    return token;
}

const verifyCookies = (token: string): {id: string} => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new AppError("JWT secret is not defined in env.", 500);
    }

    try {
        const userId = jwt.verify(token, secret) as { id: string };
        return userId;
    } catch (error) {
        throw new AppError("Invalid token", 401);
    }
}

export { jwtGenerator, verifyCookies };