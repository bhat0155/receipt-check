import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Prisma error code for "record to delete does not exist"
const RECORD_NOT_FOUND = "P2025";

export const receiptService = {
    // create a blank session
    async createSession() {
        return await prisma.receiptSession.create({
            data: {} // empty data for now. Date and id are auto generated
        });
    },

    // get session by id
    async getSession(id: string) {
        return await prisma.receiptSession.findUnique({
            where: { id }
        });
    },

    // delete session
    async deleteSession(id: string) {
        try {
            return await prisma.receiptSession.delete({
                where: { id }
            });
        } catch (err) {
            // record not found -> return null so the controller responds 404 instead of 500
            if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === RECORD_NOT_FOUND) {
                return null;
            }
            throw err;
        }
    },

    // update session based on result of ocr and llms
    async updateSession(id: string, data: Prisma.ReceiptSessionUpdateInput) {
        return await prisma.receiptSession.update({
            where: { id },
            data
        });
    }
};
