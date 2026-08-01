import { createBoard, getBoards, updateBoard , deleteBoard} from "../services/boardServices.js";

async function createBoardController(req, res) {
    try {
        const { title } = req.body;
        const ownerId = req.user._id;

        const result = await createBoard(title, ownerId);

        return res.status(201).json(result);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}
async function getBoardsController(req, res) {
    try {
        const ownerId = req.user._id;

        const result = await getBoards(ownerId);

        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}
async function updateBoardController(req,res){
    try{
        const boardId = req.params.id;
        const title = req.body.title;
        const ownerId = req.user._id;
        const result = await updateBoard(boardId , ownerId , title);
        return res.status(200).json(result);
    }catch(error){
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}
async function deleteBoardController(req,res){
    try{
        const boardId = req.params.id;
        const ownerId = req.user._id;
        const result = await deleteBoard(boardId, ownerId);
        return res.status(200).json(result);
    }catch(error){
        if (error.message === "Board not found or unauthorized") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export { createBoardController, getBoardsController, updateBoardController , deleteBoardController };