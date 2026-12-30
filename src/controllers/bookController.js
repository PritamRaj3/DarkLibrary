import { apiError } from "../utility/apiError";
import { asyncHandler } from "../utility/asyncHandler"

const bookSeat= asyncHandler(async(req,res)=>{
    const {userName, } = req.user;

    if(!userName){
        throw new apiError(444, "You are not authenticate");
    }

    


});

export {bookSeat}