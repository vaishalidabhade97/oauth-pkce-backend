import { OAuth2Client } from "google-auth-library";

export const verifyGoogleToken = async (idToken) => {
    const { GOOGLE_CLIENT_ID } = process.env;

    const client = new OAuth2Client(GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID
    });
    return ticket.getPayload();
}