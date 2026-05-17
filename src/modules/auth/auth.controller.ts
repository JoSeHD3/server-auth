import type { Request, Response } from "express";
import { login, me, register } from "./auth.service.js";
import { credentialsBodySchema } from "./auth.validator.js";
import { toSafeUser } from "../../lib/toSafeUser.js";
import { AppError } from "../../errors/AppError.js";

const authCookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};

const registerController = async (req: Request, res: Response) => {
    const parsedBody = credentialsBodySchema.safeParse(req.body);

    if (!parsedBody.success) {
        throw new AppError("Invalid registration payload", 422);
    }

    const token = req.query.token;

    if (typeof token !== "string" || token.length !== 36) {
        throw new AppError("Invitation is incorrect", 422);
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
        throw new AppError("Invalid login payload", 422);
    }

    const { user, token } = await login(parsedBody.data);

    if (!token) {
        throw new AppError("Unauthorized", 401);
    }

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
        throw new AppError("Unauthorized", 401);
    }

    const { id: userId } = await me(token);

    return res.status(200).json({
        data: { id: userId },
        message: "User authorized",
    });
};

export { registerController, loginController, meController };