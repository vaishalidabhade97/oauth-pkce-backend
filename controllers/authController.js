import jwt from 'jsonwebtoken';
import { verifyGoogleToken } from "../services/googleService.js";
import { generateOTP, otpAttempts, otpStore } from "../services/otpService.js";
import { generateTokens, refreshTokensDB } from "../services/tokenService.js";

// Google login
export const googleLogin = async (req, res) => {
    const { idToken } = req.body;

    try {
        const payload = await verifyGoogleToken(idToken);
        const userId = payload.sub;
        const email = payload.email;

        // Rate limit
        const attempts = (otpAttempts.get(userId) || 0) + 1;
        otpAttempts.set(userId, attempts);

        if (attempts > 5) {
            return res.status(429).json({
                error: "Too many OTP requests"
            });
        }

        const otp = generateOTP();
        otpStore.set(userId, {
            otp,
            email,
            expires: Date.now() + 5 * 60 * 1000
        });

        // Send via Brevo
        await sendOtpEmail(email, otp);

        res.json({
            message: "OTP sent to email",
            userId
        });

    } catch (err) {
        res.status(401).json({ error: "Invalid google token" });
    }
}

// Verify OTP -> issue tokens
export const verifyOTP = (req, res) => {
    const { userId, otp} = req.body;
    
    const record = otpStore.get(userId);

    if (!record) {
        return res.status(400).json({error: "No OTP found"});
    }

    if (record.expires < Date.now()) {
        return res.status(400).json({ error: "OTP expired"});
    }

    if (record.otp !== otp) {
        return res.status(400).json({ error: "Invalid OTP"});
    }

    otpStore.delete(userId);
    otpAttempts.delete(userId);

    const tokens = generateTokens(userId);
    res.json(tokens);
}

// Refresh token api
export const refreshToken = async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken || !refreshTokensDB.has(refreshToken)) {
        return res.sendStatus(403);
    }

    try {
        const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
        refreshTokensDB.delete(refreshToken);
        const tokens = generateTokens(payload.userId);
        res.json(tokens);

    } catch {
        res.sendStatus(403);
    }
};

// Resend OTP
export const resendOTP = async (req, res) => {
    const { userId } = req.body;

    const record = otpStore.get(userId);

    if (!record) {
        return res.status(400).json({ error: "No user found"});
    }

    const otp = generateOTP();
    
    otpStore.set(userId, {
        ...record,
        otp,
        expires: Date.now() + 5 * 60 * 1000
    });

    await sendOtpEmail(record.email, otp);

    res.json({ message: "OTP resent" });
};

// Logout

export const logout = (req, res) => {
    const { refreshToken } = req.body;
    refreshTokensDB.delete(refreshToken);
    res.json({ message: "Logged out" });
}

// Protected routes

export const profile = (req, res) => {
    res.json({ name: "vaishali", id: req.user.userId })
};

export const posts = (req, res) => {
    res.json([{ id: 1, title: "Post 1" }]);
};

export const notifications = (req, res) => {
    res.json([{ id: 1, msg: "New message" }]);
};
