import Board from "../models/Board.js";

async function createBoard(title , owner){
   try{
        if(!title || !title.trim()) throw new Error("Title is required");
        const newboard = new Board({title: title.trim() , owner});
        await newboard.save();
        return {success:true , message: "Board created successfully" , board: newboard};
   }catch(error){
        console.log("error in createBoard service: " , error.message);
        throw new Error(error.message);
   }
}
async function getBoard(boardId, ownerId) {
    const board = await Board.findOne({ _id: boardId, owner: ownerId });
    if (!board) throw new Error("Board not found or unauthorized");
    return { success: true, board };
}
async function getBoards(ownerId) {
    try {
        const boards = await Board.find({
            owner: ownerId
        }).sort({ createdAt: -1 });

        return {
            success: true,
            boards
        };
    } catch (error) {
        console.log("Error in getBoards service:", error.message);
        throw new Error(error.message);
    }
}
async function updateBoard(boardId, ownerId, title){
    try{
        if(!title || !title.trim()) throw new Error("Title is required");
        const board = await Board.findOneAndUpdate({_id: boardId,owner: ownerId}, {title: title.trim()} ,{ returnDocument: "after" });
        if (!board) {
            throw new Error("Board not found or unauthorized");
        }
        return {success: true , message: "Board updated successfully", board};
    }catch(error){
        console.log("Error in updateboard service:" , error.message);
        throw new Error(error.message);
    }
}
async function deleteBoard(boardId, ownerId){
    try{
        const board = await Board.findOneAndDelete({_id: boardId,owner: ownerId});
        if(!board) throw new Error("Board not found or unauthorized");
        return {success: true, message: "Board deleted successfully"};
    }catch(error){
        console.log("Error in deleteboard service:" , error.message);
        throw error;
    }
}
export {createBoard, getBoards, updateBoard,getBoard, deleteBoard};