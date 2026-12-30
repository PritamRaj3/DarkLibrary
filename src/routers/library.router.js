import { Router } from "express";
import { libraryList } from "../controllers/librareyControllers.js";
import { bookSeat } from "../controllers/bookController.js";
import { VerifyAuth } from "../middileWare/authMiddleWare.js";


const router = Router();

router.route("/library-list").get(libraryList);
router.route("/book-seat").post(VerifyAuth, bookSeat);



export default router 