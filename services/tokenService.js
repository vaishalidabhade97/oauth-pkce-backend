import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export const refreshTokensDB = new Set();

export const generateTokens = (userId) => {
    const { ACCESS_SECRET, REFRESH_SECRET } = process.env;

    const accessToken = jwt.sign(
        { userId },
        ACCESS_SECRET,
        {
            expiresIn: '15m'
        }
    );
    const refreshToken = jwt.sign(
        { userId, tokenId: uuidv4() },
        REFRESH_SECRET,
        {
            expiresIn: "7d"
        }
    );
    refreshTokensDB.add(refreshToken);
    return { accessToken, refreshToken };
}