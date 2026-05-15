import { createInvitation } from "./invitation.service.js";
import { createInvitationBodySchema } from "./invitation.validator.js"
import type { Request, Response } from "express"

const createInvitationController = async (req: Request, res: Response) => {
    const parsedBody = createInvitationBodySchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(422).json({
            message: "Invalid invitation create payload."
        });
    }

    const invitation = await createInvitation(parsedBody.data)

    return res.status(201).json({
        data: invitation,
        message: "Invitation created."  
    });

    
} 

export { createInvitationController };