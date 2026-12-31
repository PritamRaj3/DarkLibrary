import { apiError } from "../utility/apiError.js";
import { asyncHandler } from "../utility/asyncHandler.js"

const bookSeat= asyncHandler(async(req,res)=>{
    const {userName, } = req.user;

    if(!userName){
        throw new apiError(444, "You are not authenticate");
    }

    


});

export {bookSeat}