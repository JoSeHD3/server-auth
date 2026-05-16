import jwt from "jsonwebtoken";

const jwtGenerator = (payload: object): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT secret is not defined in env.");
    }

    const token = jwt.sign(payload, secret, {
        expiresIn: "7d",
    });

    return token;
}

export { jwtGenerator };