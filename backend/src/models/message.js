import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderName: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
}, { timestamps: true });

export default mongoose.model("Message", messageSchema);
