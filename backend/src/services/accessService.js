import mongoose from "mongoose";
import Board from "../models/Board.js";

// Returns "owner", "editor", "viewer", or null if the user has no access
async function getRole(boardId, userId) {
    if (!mongoose.isValidObjectId(boardId)) return null;
    const board = await Board.findById(boardId).select("title owner members");
    if (!board) return null;
    if (String(board.owner) === String(userId)) return { board, role: "owner" };
    const member = board.members.find((m) => String(m.user) === String(userId));
    return member ? { board, role: member.role } : null;
}

export { getRole };
