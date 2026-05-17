import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request, Response } from "express";
import type { createInvitation } from "../src/modules/invitation/invitation.service.js";
import { errorHandler } from "../src/middlewares/errorHandler.js";

const createInvitationMock = jest.fn() as jest.MockedFunction<typeof createInvitation>;

let createInvitationController: typeof import("../src/modules/invitation/invitation.controller.js").createInvitationController;

beforeAll(async () => {
  await jest.unstable_mockModule("../src/modules/invitation/invitation.service.js", () => ({
    createInvitation: createInvitationMock,
  }));

  ({ createInvitationController } = await import("../src/modules/invitation/invitation.controller.js"));
});

beforeEach(() => {
  jest.clearAllMocks();
});

const invokeWithErrorHandler = async (
  controller: (req: Request, res: Response) => Promise<unknown>,
  req: Request,
  res: Response,
) => {
  try {
    await controller(req, res);
  } catch (error) {
    errorHandler(error as Error, req, res, jest.fn());
  }
};

describe("createInvitationController", () => {
  it("returns 422 when the invitation payload is invalid", async () => {
    const req = {
      body: {
        name: "n",
        surname: "s",
        age: 0,
      },
    } as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await invokeWithErrorHandler(createInvitationController, req, res);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Invalid invitation payload",
    });
  });
});

describe("createInvitationController", () => {
  it("returns 201 when the invitation payload is valid", async () => {
    createInvitationMock.mockResolvedValueOnce({
      token: "test-token",
      name: "Sergi",
      surname: "Samper",
      age: 30,
      expiresAt: new Date("2026-05-15T00:00:00.000Z"),
    } as Awaited<ReturnType<typeof createInvitation>>);

    const req = {
      body: {
        name: "Sergi",
        surname: "Samper",
        age: 30,
      },
    } as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await createInvitationController(req, res);

    expect(createInvitationMock).toHaveBeenCalledWith({
      name: "Sergi",
      surname: "Samper",
      age: 30,
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      data: expect.any(Object),
      message: "Invitation created.",
    });
  });
});
