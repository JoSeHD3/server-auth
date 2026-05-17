import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import type { Invitation } from "../../generated/prisma/client.js";
import type { CreateInvitationBody } from "./invitation.validator.js";
import { AppError } from "../../errors/AppError.js";

//We set time of invitation expiring throughr env variable but if its not set we set it defaultly to 5 minutes
const INVITATION_EXPIRING_TIME = Number(process.env.INVITATION_EXPIRING_TIME) || 300000;

const createInvitation = async (data: CreateInvitationBody): Promise<Invitation> => {
  const { name, surname, age } = data;

  const invitation = await prisma.invitation.create({
    data: {
      token: randomUUID(),
      name,
      surname,
      age,
      expiresAt: new Date(Date.now() + INVITATION_EXPIRING_TIME),
    },
  });

  if (!invitation) {
    throw new AppError("Failed to create invitation", 500);
  }

  return invitation;
};

export { createInvitation };
