import { Library } from "../modal/libraryModal.js";
import { apiResponse } from "../utility/apiResponse.js";
import { asyncHandler } from "../utility/asyncHandler.js";

const libraryList = asyncHandler(async (req, res) => {

    const library = await Library.find();

    return res.status(200).json(new apiResponse(200, library, "All Library Data"));
});


export { libraryList }
