import { createInvitation } from "./invitation.service.js";
import { createInvitationBodySchema } from "./invitation.validator.js"
import type { Request, Response } from "express"

const createInvitationController = (req: Request, res: Response) => {
    const parsedBody = createInvitationBodySchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(422).json({
            message: "Invalid invitation create payload."
        });
    }

    return createInvitation(parsedBody.data)
        .then((invitation) => {
            res.status(201).json({
                data: invitation,
                message: "Invitation created."
            });
        })
        .catch(() => {
            res.status(500).json({
                message: "Failed to create invitation.",
            });
        });
} 

export { createInvitationController };