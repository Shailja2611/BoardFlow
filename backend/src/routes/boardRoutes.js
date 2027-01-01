import express from "express";
import { createBoardController, getBoardsController,getBoardController , updateBoardController , deleteBoardController} from "../controllers/boardController.js";
import auth from "../middlewares/authMiddleware.js";
import { listMembers, addMember, removeMember } from "../controllers/membercontrol.js";

const boardRouter = express.Router();

boardRouter.post("/", auth, createBoardController);
boardRouter.get("/", auth, getBoardsController);
boardRouter.get("/:id", auth, getBoardController);
boardRouter.put("/:id", auth , updateBoardController);
boardRouter.delete("/:id" , auth , deleteBoardController);
boardRouter.get("/:id/members", auth, listMembers);
boardRouter.post("/:id/members", auth, addMember);
boardRouter.delete("/:id/members/:userId", auth, removeMember);
export default boardRouter;