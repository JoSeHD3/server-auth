interface Invitation {
    id: string;
    token: string;
    name: string;
    surname: string;
    age: number;
    expiresAt: Date;
    usedAt: Date | null;
}

export { Invitation }