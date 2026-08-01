import express from "express";
import { createBoardController, getBoardsController , updateBoardController , deleteBoardController} from "../controllers/boardController.js";
import auth from "../middlewares/authMiddleware.js";

const boardRouter = express.Router();

boardRouter.post("/", auth, createBoardController);
boardRouter.get("/", auth, getBoardsController);
boardRouter.put("/:id", auth , updateBoardController);
boardRouter.delete("/:id" , auth , deleteBoardController);
export default boardRouter;