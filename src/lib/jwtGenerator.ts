import jwt from "jsonwebtoken";
import { SafeUser } from "../types/SafeUser.js";
import { toSafeUser } from "./toSafeUser.js";
import { User } from "../generated/prisma/client.js";

const jwtGenerator = (payload: object): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT secret is not defined in env.");
    }

    const token = jwt.sign(payload, secret, {
        expiresIn: "7d",
    });

    return token;
}

const verifyCookies = (token: string): SafeUser => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT secret is not defined in env.");
    }

    try {
        const user = jwt.verify(token, secret) as User;
        return toSafeUser(user);
    } catch (error) {
        throw new Error("Invalid token");
    }
}

export { jwtGenerator, verifyCookies };