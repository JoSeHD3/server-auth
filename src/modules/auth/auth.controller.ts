import type { Request, Response } from "express";
import { login, me, register } from "./auth.service.js";
import { credentialsBodySchema } from "./auth.validator.js";
import { toSafeUser } from "../../lib/toSafeUser.js";

const authCookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

const registerController = async (req: Request, res: Response) => {
    const parsedBody = credentialsBodySchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(422).json({
            message: "Invalid registration payload",
        });
    }

    const token = req.query.token;

    if (typeof token !== "string" || token.length !== 36) {
        return res.status(422).json({
            message: "Invitation is incorrect",
        });
    }   


    const user = await register(parsedBody.data, token);
    const safeUser = toSafeUser(user);

    return res.status(201).json({
        data: safeUser,
        message: "Registration completed",
    });

};

const loginController = async (req: Request, res: Response) => {
    const parsedBody = credentialsBodySchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(422).json({
            message: "Invalid login payload",
        });
    }

    const { user, token } = await login(parsedBody.data);
    const safeUser = toSafeUser(user);

    res.cookie("token", token, authCookieOptions);

    return res.status(200).json({
        data: safeUser,
        message: "Login successful",
    });
}

const meController = async (req: Request, res: Response) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized",
        });
    }

    try {
        const safeUser = await me(token);
        return res.status(200).json({
            data: safeUser,
            message: "User authorized",
        });
    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized",
        });
    }
};

export { registerController, loginController, meController };