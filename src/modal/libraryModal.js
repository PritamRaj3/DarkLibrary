import mongoose, {  Schema } from "mongoose";

const librarySchema = new Schema({
    libraryName: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    availableSeats: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    createdUser: {
        type: Schema.Types.ObjectId,
        ref: "user"
    }

}, { timestamps: true });

export const Library = mongoose.model("library", librarySchema)
