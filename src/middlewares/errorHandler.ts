import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { ZodError } from "zod";

const errorHandler: ErrorRequestHandler = (error: Error | AppError, req: Request, res: Response, next: NextFunction) => {
    let statusCode = 500;
    let status = "error";
    let message = "Internal Server Error";

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
    }

    if (error instanceof ZodError) { 
        statusCode = 422;
        message = `[${error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(", ")}]`;
    }

    return res.status(statusCode).json({
        status,
        message,
    });
};

export { errorHandler };