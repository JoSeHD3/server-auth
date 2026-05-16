import type { Request, Response } from "express";
import { login, register } from "./auth.service.js";
import { credentialsBodySchema } from "./auth.validator.js";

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

    return res.status(201).json({
        data: user,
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

    return res.status(200).json({
        data: { user, token },
        message: "Login successful",
    });
}

export { registerController, loginController };