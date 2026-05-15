import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request, Response } from "express";
import type { register } from "../src/modules/auth/auth.service.js";

const registerMock = jest.fn() as jest.MockedFunction<typeof register>;

let registerController: typeof import("../src/modules/auth/auth.controller.js").registerController;

beforeAll(async () => {
  await jest.unstable_mockModule("../src/modules/auth/auth.service.js", () => ({
    register: registerMock,
  }));

  ({ registerController } = await import("../src/modules/auth/auth.controller.js"));
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe("registerController", () => {
  it("returns 422 when the registration payload is invalid", async () => {
    const req = {
      body: {
        email: "not-an-email",
        password: "short",
      },
      query: {
        token: "token-4343",
      },
    } as unknown as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await registerController(req, res);

    expect(registerMock).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid registration payload",
    });
  });

  it("returns 422 when the invitation token is missing or invalid", async () => {
    const req = {
      body: {
        email: "sergi@example.com",
        password: "Password1",
      },
      query: {
        token: "wrong",
      },
    } as unknown as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await registerController(req, res);

    expect(registerMock).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invitation is incorrect",
    });
  });

  it("returns 201 when the registration payload is valid", async () => {
    registerMock.mockResolvedValueOnce({
      id: "user-id",
      email: "sergi@example.com",
      passwordHash: "asdasdasdasdasdasd",
      name: "Sergi",
      surname: "Samper",
      age: 30,
      invitationId: "1",
      createdAt: new Date("2026-05-15T00:00:00.000Z"),
      updatedAt: new Date("2026-05-15T00:00:00.000Z"),
      isActive: true,
    });

    const req = {
      body: {
        email: "sergi@example.com",
        password: "Password1",
      },
      query: {
        token: "12345678-1234-1234-1234-123456789012",
      },
    } as unknown as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await registerController(req, res);

    expect(registerMock).toHaveBeenCalledWith(
      {
        email: "sergi@example.com",
        password: "Password1",
      },
      "12345678-1234-1234-1234-123456789012",
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      data: expect.any(Object),
      message: "Registration completed",
    });
  });
});