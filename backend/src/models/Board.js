import mongoose from "mongoose";

const boardSchema = new mongoose.Schema({
    title: {type: String , required: true , trim: true, maxlength:100},
    owner: {type: mongoose.Schema.Types.ObjectId, ref: "User" , required: true},
    shapes: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    }
},{timestamps: true})

const Board = mongoose.model("Board", boardSchema);

export default Board;