import bcrypt from "bcrypt";

const DEFAULT_SALT_ROUNDS = Number(process.env.SALT) || 10;

const hashPassword = async (password: string): Promise<string> => {
    return await bcrypt.hash(password, DEFAULT_SALT_ROUNDS);
};

export { hashPassword };