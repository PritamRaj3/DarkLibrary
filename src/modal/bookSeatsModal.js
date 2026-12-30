import mongoose, { Schema } from "mongoose";

const bookSeatsModalSchema = new Schema({

    bookedUser: {
        type: Schema.Types.ObjectId,
        ref: "user"
    },
    status: {
        type: String,
    },
    libarayID: { type: Schema.Types.ObjectId, ref: "library" },

    timing:{
        type: Number
    },
    vaild:{
        type: Number
    },
    

}, { timestamps: true });

export const BookSeat = mongoose.model("bookSeat",bookSeatsModalSchema);
