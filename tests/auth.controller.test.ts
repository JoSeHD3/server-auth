import { beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request, Response } from "express";
import type { login, me, register } from "../src/modules/auth/auth.service.js";
import { errorHandler } from "../src/middlewares/errorHandler.js";

const registerMock = jest.fn() as jest.MockedFunction<typeof register>;
const loginMock = jest.fn() as jest.MockedFunction<typeof login>;
const meMock = jest.fn() as jest.MockedFunction<typeof me>;

let registerController: typeof import("../src/modules/auth/auth.controller.js").registerController;
let loginController: typeof import("../src/modules/auth/auth.controller.js").loginController;

beforeAll(async () => {
  await jest.unstable_mockModule("../src/modules/auth/auth.service.js", () => ({
    register: registerMock,
    login: loginMock,
    me: meMock,
  }));

  ({ registerController, loginController } = await import("../src/modules/auth/auth.controller.js"));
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

    await invokeWithErrorHandler(registerController, req, res);

    expect(registerMock).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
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

    await invokeWithErrorHandler(registerController, req, res);

    expect(registerMock).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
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

describe("loginController", () => {
  it("returns 422 when the login payload is invalid", async () => {
    const req = {
      body: {
        email: "asdasd",
        password: "asd",
      },
    } as unknown as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      cookie: jest.fn().mockReturnThis(),
    } as unknown as Response;

    await invokeWithErrorHandler(loginController, req, res);

    expect(loginMock).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      message: "Invalid login payload",
    });
  });

  it("returns 200 and stores the jwt in an httpOnly cookie", async () => {
    loginMock.mockResolvedValueOnce({
      user: {
        id: "1",
        email: "sergi@example.com",
        passwordHash: "hashed-password",
        name: "Sergi",
        surname: "Samper",
        age: 30,
        invitationId: "1",
        createdAt: new Date("2026-05-15T00:00:00.000Z"),
        updatedAt: new Date("2026-05-15T00:00:00.000Z"),
        isActive: true,
      },
      token: "jwt-token",
    });

    const req = {
      body: {
        email: "sergi@example.com",
        password: "Password1",
      },
    } as unknown as Request;

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      cookie: jest.fn().mockReturnThis(),
    } as unknown as Response;

    await loginController(req, res);

    expect(loginMock).toHaveBeenCalledWith({
      email: "sergi@example.com",
      password: "Password1",
    });
    expect(res.cookie).toHaveBeenCalledWith(
      "token",
      "jwt-token",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
      }),
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      data: {
        id: "1",
        email: "sergi@example.com",
        name: "Sergi",
        surname: "Samper",
        age: 30,
        createdAt: new Date("2026-05-15T00:00:00.000Z"),
        updatedAt: new Date("2026-05-15T00:00:00.000Z"),
      },
      message: "Login successful",
    });
  });
});