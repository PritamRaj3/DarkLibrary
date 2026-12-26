import { Router } from "express";
import { libraryList } from "../controllers/librareyControllers.js";


const router = Router();

router.route("/library-list").get(libraryList);



export default router 