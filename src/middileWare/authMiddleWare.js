import JWT from "jsonwebtoken";
import { apiError } from "../utility/apiError.js";
import { User } from "../modal/userModal.js";
import 'dotenv/config';
import { asyncHandler } from "../utility/asyncHandler.js";

export const VerifyAuth = asyncHandler(async (req, res, next) => {
    try {

        let Token = req.cookies?.accesstoken || req.header("Authorization")?.replace("Bearer", "");

        console.log(Token);
        console.log("Cookie Token:", req.cookies?.accesstoken);
        console.log("Auth Header:", req.header("Authorization"));
        console.log("Secret Exists:", !!process.env.ACCESS_TOKEN_SECRET);

        if (!Token) {
            throw new apiError(420, "Unauthorized Request")
        }

        const DecodeToken = JWT.verify(Token, process.env.ACCESS_TOKEN_SECRET);

        let user = await User.findById(DecodeToken._id).select("-password -refreshToken");

        if (user) {
            req.user = user;
            next();
        } else {
            throw new apiError(421, "Invaild Access Token")
        }

    } catch (error) {
        throw new apiError(401, error?.message || "Invaild Token ? 🥱")
    }
})