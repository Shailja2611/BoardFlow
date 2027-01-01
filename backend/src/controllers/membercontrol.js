import Board from "../models/Board.js";
import User from "../models/User.js";
import { getRole } from "../services/accessService.js";
import { accessChanged } from "../socket.js";

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// Only the creator of a board can see or change who it is shared with
async function ownedBoard(req, res) {
    const access = await getRole(req.params.id, req.user._id);
    if (access?.role === "owner") return access.board;
    fail(res, access ? 403 : 404, access ? "Only the board owner can share it" : "Board not found");
    return null;
}

async function memberList(boardId) {
    const board = await Board.findById(boardId).populate("members.user", "username email");
    return board.members
        .filter((m) => m.user)
        .map((m) => ({ id: m.user._id, username: m.user.username, email: m.user.email, role: m.role }));
}

async function listMembers(req, res) {
    if (!(await ownedBoard(req, res))) return;
    res.json({ success: true, members: await memberList(req.params.id) });
}

async function addMember(req, res) {
    const board = await ownedBoard(req, res);
    if (!board) return;
    const { email, role } = req.body;
    if (!["viewer", "editor"].includes(role)) return fail(res, 400, "Role must be viewer or editor");

    const user = await User.findOne({ email: String(email || "").trim().toLowerCase() });
    if (!user) return fail(res, 404, "No account uses that email. Ask them to register first.");
    if (String(user._id) === String(board.owner)) return fail(res, 400, "You already own this board");

    // Change the role if already a member, otherwise add them
    const updated = await Board.updateOne(
        { _id: board._id, "members.user": user._id },
        { $set: { "members.$.role": role } }
    );
    if (!updated.matchedCount) {
        await Board.updateOne({ _id: board._id }, { $push: { members: { user: user._id, role } } });
    }
    accessChanged(board._id, user._id);
    res.json({ success: true, members: await memberList(board._id) });
}

async function removeMember(req, res) {
    const board = await ownedBoard(req, res);
    if (!board) return;
    await Board.updateOne({ _id: board._id }, { $pull: { members: { user: req.params.userId } } });
    accessChanged(board._id, req.params.userId);
    res.json({ success: true, members: await memberList(board._id) });
}

export { listMembers, addMember, removeMember };
