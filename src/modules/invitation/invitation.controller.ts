import { AppError } from "../../errors/AppError.js";
import { createInvitation } from "./invitation.service.js";
import { createInvitationBodySchema } from "./invitation.validator.js"
import type { Request, Response } from "express"

const createInvitationController = async (req: Request, res: Response) => {
    const parsedBody = createInvitationBodySchema.safeParse(req.body);

    if (!parsedBody.success) {
        throw new AppError("Invalid invitation payload", 422);
    }

    const invitation = await createInvitation(parsedBody.data)

    if(!invitation) { 
        throw new AppError("Invalid invitation", 401); 
    }

    return res.status(201).json({
        data: invitation,
        message: "Invitation created."  
    });

    
} 

export { createInvitationController };