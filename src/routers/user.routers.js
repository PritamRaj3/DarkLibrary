import { Router } from "express";
import {
    changePassword,
    deleteUser,
    getAllUser,
    getCurrentUser,
    loginUser,
    logOutUser,
    refreshAccessToken,
    registerUser,
    resetPassword,
    verifyForgotPasswordOtp

} from "../controllers/userController.js";
import { VerifyAuth } from "../middileWare/authMiddleWare.js";

const router = Router();


router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/logOut").post(VerifyAuth, logOutUser);
router.route("/refreshToken").post(refreshAccessToken);
router.route("/forget-password").post(changePassword);
router.route("/verify-otp").post(verifyForgotPasswordOtp);
router.route("/reset-password").post(resetPassword);
router.route("/current-user").get(VerifyAuth, getCurrentUser);
router.route("/deleteUser/:id").delete(VerifyAuth, deleteUser);
router.route("/admin").get(VerifyAuth, getAllUser);

export default router