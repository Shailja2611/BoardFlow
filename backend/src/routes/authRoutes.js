import express from "express";
import {getcurrentuser , login , register} from "../controllers/authController.js";
import auth from "../middlewares/authMiddleware.js";

const authRouter = express.Router();

authRouter.post('/register' , register);
authRouter.post('/login' , login);
authRouter.get('/user' , auth , getcurrentuser);

export default authRouter;