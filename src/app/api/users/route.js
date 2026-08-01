import { faker } from "@faker-js/faker";
import { NextResponse } from "next/server";

export const GET = () => {
    const users = Array.from({length:5}).map(() => ({
        id: faker.number.int({min:1, max:1000}),
        nombre: faker.person.firstName(),
        apellido: faker.person.lastName(),
        email: faker.internet.email(),
        phone: faker.string.numeric(10),
        avatar: faker.image.avatar(),
    }));
    return NextResponse.json(users)
}
