import { Otp } from '../modal/otpModal.js';
import { User } from '../modal/userModal.js';
import { sendOtp, verifyOtp } from '../service/otpService.js';
import { apiError } from '../utility/apiError.js';
import { apiResponse } from '../utility/apiResponse.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import jwt from 'jsonwebtoken';


// Create a function for genrate access and refress token 
const genrateAccessRefreshToken = async (userId) => {

    try {
        let user = await User.findById(userId);

        let accessToken = user.genrateAccessToken();
        let refreshToken = user.genrateRefreshToken();

        user.refreshToken = refreshToken;

        await user.save({ vaildateBeforeSave: false });

        return { accessToken, refreshToken }

    } catch (error) {

        throw new apiError(504, ` Libaray Backen said :- 'Not genrate' Something went wrong ${error}`);
    }
}
// This function create for register user
const registerUser = asyncHandler(async (req, res) => {

    const { email, password, role, address, userName, number } = req.body;

    if ([email, password, role, address, userName, number].some((field) => field?.trim() === "")) { throw new apiError(400, "All Fileds are required") };

    const existUser = await User.findOne({ $or: [{ role }, { email }, { userName }] });

    if (existUser) {
        throw new apiError(409, "user already existed in My World");
    }

    const user = await User.create({
        userName: userName.toLowerCase(),
        email,
        role,
        address,
        password,
        number
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    if (!createdUser) {
        throw new apiError(500, "Some Thing went wrong while Created user");
    } else {
        return res.status(200).json(
            new apiResponse(200, createdUser, "User Registration successfull")
        )
    }

});

// this function create for user log in 
const loginUser = asyncHandler(async (req, res) => {

    const { password, userName, email } = req.body;

    if (!(userName || email) || !password) {
        throw new apiError(407, "These Field are required for login Library Socity");
    }

    let LoginUser = await User.findOne({ $or: [{ email }, { userName }] });

    if (!LoginUser) {
        throw new apiError(412, "User Does not exist My library Socity");
    }

    const passwordCorrect = await LoginUser.isPasswordCorrect(password);
    if (passwordCorrect) {

        const { refreshToken, accessToken } = await genrateAccessRefreshToken(LoginUser._id);

        const logedUser = await User.findById(LoginUser._id).select("-password -refreshToken");

        const option = {
            httpOnly: true,
            secure: true,
            sameSite: "none"
        };

        return res.status(200).cookie("accessToken", accessToken, option).cookie("refreshToken", refreshToken, option).json(
            new apiResponse(200, "User login succesfull", { accessToken, refreshToken, user: logedUser })
        )

    }
    else {
        throw new apiError(413, "Password does not match")
    }

});

// user Logout 
const logOutUser = asyncHandler(async (req, res) => {

    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } }, { new: true });

    const option = {
        httpOnly: true,
        secure: true
    }

    return res.status(200).clearCookies("refreshToken", option).clearCookies("accessToken", option).json(new apiResponse(200, {}, "Logout user from Library Socity"))

});

// user refresh access token
const refreshAccessToken = asyncHandler(async (req, res) => {

    const incomingToken = req.cookie.refreshToken || req.body.refreshToken;

    if (incomingToken) {
        try {
            let decodeToken = jwt.verify(incomingToken, process.env.REFRESS_TOKEN_SECRET);
            let user = await User.findById(decodeToken?._id);

            if (incomingToken === user?.refreshToken) {
                const { accessToken, refreshToken } = genrateAccessRefreshToken(user._id);

                const option = { httpOnly: true, secure: true };

                return res.status(200).cookie("refreshToken", refreshToken, option).cookie("accessToken", accessToken, option).json(
                    new apiResponse(200, { refreshToken: refreshToken, accessToken: accessToken }, "Access and Refresh Token Successfull Changed. You Can login ")
                )
            } else {
                throw new apiError(408, "Invaild Token Try another way")
            }

        } catch (error) {

            throw new apiError(508, ` ${error} ? something went wrong. While Refresh accessToken`)
        }
    } else {
        throw new apiError(408, "Invaild Token You are re-login")
    }

});

// user password changed
const changePassword = asyncHandler(async (req, res) => {

    const { email } = req.body;


    if (!email) {
        throw new apiError(499, " Email is Required")
    }

    const normalizedEmail = email.toLowerCase().trim();

    // forget password
    try {
        const user = await User.findOne({ email: normalizedEmail });
        // Same response whether account exists or not
        if (user) {
            await sendOtp(normalizedEmail, "forgot-password");
        }
        return res.status(200).json(
            new apiResponse(200, "If The account exists, an OTP will be sent",)
        );
    } catch (error) {
        throw new apiError(490, `Unbale to procees User Not Found ${error}`)
    }
});

// Verify OTP
const verifyForgotPasswordOtp = asyncHandler(async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            throw new apiError(491, "Email and otp required");
        }

        const result = await verifyOtp(
            email,
            otp,
            "forgot-password"
        );

        if (!result.success) {
            throw new apiError(492, `Not verified ${result}`)
        }

        return res.status(200).json(new apiResponse(200, { message: result.message, resetToken: result.resetToken }, "successfull Verified Otp You can Procced"));

    } catch (error) {
        throw new apiError(493, `Otp Verification Faild `)
    }
})

// reset Password
const resetPassword = asyncHandler(async (req, res) => {
    try {
        const { email, resetToken, newPassword } = req.body;

        if ([email, resetToken, newPassword].some((field) => field?.trim() === "")) {
            throw new apiError(491, "All Field are required");
        }

        if (newPassword.length < 8) { throw new apiError(493, "password must be at list 8 charcter") }
        const normalizedEmail = email.toLowerCase().trim();

        // Hash received reset token
        const tokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");

        // Find and Consume Vaild ResetToken
        const otpRecord = await Otp.findOneAndUpdate(
            {
                email: normalizedEmail,
                purpose: "forgot-password",
                verified: true,
                resetTokenHash: tokenHash,
                resetTokenExpiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    resetTokenHash: null,
                    resetTokenExpiresAt: null,
                    verified: false
                }
            },
            { new: true }
        );

        if (!otpRecord) { throw new apiError(494, "Invaild or Time Out Your Session") }

        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            await Otp.deleteOne({ _id: otpRecord._id });
            throw new apiError(495, "User Not Found")
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        // Remove OTP record
        await Otp.deleteOne({ _id: otpRecord._id });

        return res.status(200).json(new apiResponse(200, "Password Change Success, you can login With New passwoard"))

    } catch (error) {
        throw new apiError(499, `Reset Password Proccess Faild These Resisone ${error} `)
    }
})

// user get profile
const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(new apiResponse(200, req.user, "Get current User Data Get"))
});

// user delete account forever
const deleteUser = asyncHandler(async (req, res) => {
    let user = User.findByIdAndDelete(req.params.id);

    if (!user) {
        throw new apiError(509, " user not Deleted try after someTime");
    } else {
        return res.status(200).json(new apiResponse(200, { name: user.UserName, email: user.email }, "User Delete Account forever"));
    }
});

// admin get all user profile data
const getAllUser = asyncHandler(async (req, res) => {

    let userName = req.user.userName;

    if (!(userName === "darkadmin")) {
        throw new apiError(433, "Yor not access")

    } else {
        let AllUser = User.find().papulate("library");

        res.status(200).json(new apiResponse(200, AllUser, "Success To find all User"));
    }

    return new apiError(433, " Your are not accesible these request")

});

// user update profile
const updateUser = asyncHandler(async (req, res) => {

    let user = User.findByIdAndUpdate(req.params.id);

});         
export { registerUser, loginUser, logOutUser, getCurrentUser, deleteUser, refreshAccessToken, changePassword, getAllUser, verifyForgotPasswordOtp, resetPassword }