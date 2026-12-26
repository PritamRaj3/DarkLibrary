import crypto from "node:crypto"
import { apiError } from "../utility/apiError.js";
import { Otp } from "../modal/otpModal.js";
import transporter from "../utility/emailSend.js";
import bcrypt from "bcrypt"

// genrate otp
const genrateOtp = () => {
    return crypto.randomInt(100000, 1000000).toString();
}


// otp send 
const sendOtp = async (email, purpose) => {

    try {
        const allowedPurpose = ["register", "email-verifaction", "forgot-password"]
        if (!allowedPurpose.includes(purpose)) {
            throw new apiError(412, "Invaild otp purpose");
        }

        email = email.toLowerCase().trim();
        const otp = genrateOtp();

        // Hash OTP
        const hashedOtp = await bcrypt.hash(otp, 10);

        // Remove previous OTP for same purpose
        await Otp.deleteMany({ email, purpose });

        // Save OTP in database
        await Otp.create({
            email,
            otp: hashedOtp,
            purpose,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        // Send email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Your Verification OTP",
            html: `
        <h2>Your OTP is ${otp}</h2>
        <p>This OTP is valid for 5 minutes.</p>
        <p>Do not share this OTP with anyone.</p>
      `
        });
    } catch (error) {
        // Don't leave an active OTP if email delivery fails
        await Otp.deleteMany({ email, purpose }).catch(() => { });

        return new apiError(410, "Otp Not Sent")

    }
}

// Verify Otp

const verifyOtp = async (email, purpose, otp) => {
    email = email.toLowerCase().trim();

    const otpRecord = await Otp.findOne({
        email,
        purpose,
        verified: false,
        expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
        return {
            success: false,
            message: "OTP expired or not found"
        };
    }

    // Maximum 5 attempts
    if (otpRecord.attempts >= 5) {
        await Otp.deleteOne({ _id: otpRecord._id });

        return {
            success: false,
            message: "Maximum OTP attempts exceeded"
        };
    }

    const isMatch = await bcrypt.compare( String(otp),otpRecord.otp);

    if (!isMatch) {
        await Otp.updateOne(
            { _id: otpRecord._id },
            { $inc: { attempts: 1 } }
        );

        return {
            success: false,
            message: "Invalid OTP"
        };
    }

    // OTP successfully verified
    if (purpose === "forgot-password") {
        const resetToken = crypto.randomBytes(32).toString("hex");

        const resetTokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        otpRecord.verified = true;
        otpRecord.resetTokenHash = resetTokenHash;
        otpRecord.resetTokenExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
        );
        otpRecord.expiresAt = otpRecord.resetTokenExpiresAt;

        await otpRecord.save();

        return {
            success: true,
            message: "OTP verified successfully",
            resetToken
        };
    }

    otpRecord.verified = true;
    await otpRecord.save();

    return {
        success: true,
        message: "OTP verified successfully"
    };
};


export {genrateOtp, verifyOtp, sendOtp}
