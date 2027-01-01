import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Board from "./models/Board.js";
import Message from "./models/message.js";
import User from "./models/User.js";
import { getRole } from "./services/accessService.js";

let io;
const room = (boardId) => `board:${boardId}`;
console.log("BOARD SCHEMA:", Board.schema.obj);
console.log("SHAPES PATH:", Board.schema.path("shapes"));

// Run tasks for one board one at a time, so changes stay in order
const queues = new Map();
function inOrder(boardId, task) {
    const next = (queues.get(boardId) ?? Promise.resolve()).then(task);
    const tail = next.catch(() => {}).then(() => {
        if (queues.get(boardId) === tail) queues.delete(boardId);
    });
    queues.set(boardId, tail);
    return next;
}

// Reject broken data so it can't crash other people's canvases
function validShape(s) {
    const num = Number.isFinite;
    if (!s || typeof s.id !== "string" || typeof s.color !== "string" || !num(s.size)) return false;
    if (s.type === "pen") return Array.isArray(s.points) && s.points.length > 0 && s.points.every((p) => num(p?.x) && num(p?.y));
    if (!num(s.x) || !num(s.y)) return false;
    if (s.type === "rect" || s.type === "circle") return num(s.width) && num(s.height);
    return (s.type === "text" || s.type === "note") && typeof s.text === "string" && s.text.length <= 5000;
}

async function saveChanges(boardId, { upsert, remove }) {
    if (remove.length) await Board.updateOne({ _id: boardId }, { $pull: { shapes: { id: { $in: remove } } } });
    for (const shape of upsert) {
        const result = await Board.updateOne({ _id: boardId, "shapes.id": shape.id }, { $set: { "shapes.$": shape } });
        if (!result.matchedCount) await Board.updateOne({ _id: boardId }, { $push: { shapes: shape } });
    }
}

// Called when the owner shares, changes a role, or removes someone
export function accessChanged(boardId, userId) {
    io.in(`user:${userId}`).socketsLeave(room(boardId));
    io.to(`user:${userId}`).emit("board:access", String(boardId));
}

export function startSocket(server) {
    io = new Server(server, { cors: { origin: "*" }, maxHttpBufferSize: 2e6 });

    io.use((socket, next) => {
        try {
            const decoded = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
            socket.userId = decoded.id || decoded._id;
            next();
        } catch {
            next(new Error("Not authorized"));
        }
    });

    io.on("connection", (socket) => {
        socket.join(`user:${socket.userId}`);

        // Every event re-checks the role, so removed users lose access at once
        const on = (event, handler) => socket.on(event, (boardId, data, reply) => {
            if (typeof reply !== "function") return;
            inOrder(String(boardId), async () => {
                const access = await getRole(boardId, socket.userId);
                if (!access) return reply({ ok: false, message: "You don't have access to this board" });
                reply({ ok: true, ...(await handler(access, data)) });
            }).catch((error) => {
                console.error(`${event} failed:`, error.message);
                reply({ ok: false, message: error.message });
            });
        });

        // on("join", async ({ board, role }) => {
        //     socket.join(room(board._id));
        //     const { shapes } = await Board.findById(board._id).select("shapes").lean();
        //     const messages = await Message.find({ board: board._id }).sort({ createdAt: -1 }).limit(100).lean();
        //     return { board: { _id: board._id, title: board.title, role }, shapes, messages: messages.reverse() };
        // });
        on("join", async ({ board, role }) => {
    socket.join(room(board._id));

    const boardData = await Board.findById(board._id)
        .select("shapes")
        .lean();

    console.log("BOARD DATA:", boardData);
    console.log("BOARD SHAPES:", boardData?.shapes);

    const messages = await Message.find({ board: board._id })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

    return {
        board: { _id: board._id, title: board.title, role },
        shapes: boardData?.shapes ?? [],
        messages: messages.reverse()
    };
});

        on("shapes:change", async ({ board, role }, changes) => {
            if (role === "viewer") throw new Error("You can only view this board");
            const { upsert, remove } = changes ?? {};
            if (!Array.isArray(upsert) || !Array.isArray(remove) || !upsert.every(validShape)
                || !remove.every((id) => typeof id === "string")) throw new Error("Invalid drawing data");
            await saveChanges(board._id, { upsert, remove });
            socket.to(room(board._id)).emit("shapes:changed", String(board._id), { upsert, remove });
        });

        // Viewers may chat too
        on("chat:send", async ({ board }, text) => {
            const user = await User.findById(socket.userId).select("username");
            const message = await Message.create({ board: board._id, sender: user._id, senderName: user.username, text: String(text) });
            io.to(room(board._id)).emit("chat:new", String(board._id), message);
        });
    });
}
