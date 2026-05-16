import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import type { Invitation } from "../../generated/prisma/client.js";
import type { CreateInvitationBody } from "./invitation.validator.js";

//We set time of invitation expiring throughr env variable but if its not set we set it defaultly to 5 minutes
const INVITATION_EXPIRING_TIME = Number(process.env.INVITATION_EXPIRING_TIME) || 300000;

const createInvitation = async (data: CreateInvitationBody): Promise<Invitation> => {
  const { name, surname, age } = data;

  return await prisma.invitation.create({
    data: {
      token: randomUUID(),
      name,
      surname,
      age,
      expiresAt: new Date(Date.now() + INVITATION_EXPIRING_TIME),
    },
  });
};

export { createInvitation };
