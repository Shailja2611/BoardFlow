import {registerUser , loginuser , getCurrentUser} from "../services/authServices.js";

//register user
async function register(req, res,next){
    try{
        const {username , email , password} =req.body;
        if(!username ||!email || !password){
            return res.status(400).json({success:false, message: "All fields are required"});
        }
        const result =await registerUser(username , email , password);
        return res.status(201).json({success: result.success , message: result.message , token: result.token , user: result.user});
    }catch(error){
        return res.status(500).json({success: false, message: error.message});
    }
}


//login user
async function login(req, res){
    try{
        const {email , password} =req.body;
        if(!email || !password){
            return res.status(400).json({success:false, message: "All fields are required"});
        }
        const result =await loginuser(email , password);
        return res.status(200).json({success: result.success , message: result.message , token: result.token , user: result.user});
    }catch(error){
        return res.status(500).json({success: false, message: error.message});
    }
}

//get current user
async function getcurrentuser(req, res){
    try{
        const userId =req.user._id;
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized"});
        }
        const result =await getCurrentUser(userId);
        return res.status(200).json({success: result.success , message: result.message , user: result.user});
    }catch(error){
        return res.status(500).json({success: false, message: error.message});
    }
}

export {register , login ,getcurrentuser};