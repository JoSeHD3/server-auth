import { Router } from "express";
import { createInvitationController } from "./invitation.controller.js";

const invitationRouter = Router();

invitationRouter.post("/", createInvitationController);

export { invitationRouter };