export const otpStore = new Map();
export const otpAttempts = new Map();

export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}