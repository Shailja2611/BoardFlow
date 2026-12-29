import express from "express";
import { createBoardController, getBoardsController,getBoardController , updateBoardController , deleteBoardController} from "../controllers/boardController.js";
import auth from "../middlewares/authMiddleware.js";

const boardRouter = express.Router();

boardRouter.post("/", auth, createBoardController);
boardRouter.get("/", auth, getBoardsController);
boardRouter.get("/:id", auth, getBoardController);
boardRouter.put("/:id", auth , updateBoardController);
boardRouter.delete("/:id" , auth , deleteBoardController);
export default boardRouter;