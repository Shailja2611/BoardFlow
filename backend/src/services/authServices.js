import User from "../models/User.js";

async function registerUser(username , email , password){
        try{
            //check if user already exists
            const existingUser = await User.findOne({email});
            if(existingUser) throw new Error("User already exists");

            //create user
            const user =new User({username, email , password});
            await user.save();

            const token = user.generateToken();
            const safeUser = {
                id:user._id,
                username:user.username,
                email:user.email,
                avatar:user.avatar
            }
            return {success: true , message: "User registered successfully" , token , user: safeUser};

        }catch(error){
            console.log("Error in register service:  " , error.message);
            throw new Error(error.message);
        }
}
async function loginuser(email , password){
        try{
            if(!email || !password){
                throw new Error("All fields are required");
            }
            //find user 
            const user = await User.findOne({email});
            if(!user) throw new Error("Invalid email or password");

            //check password
            const ismatch = await user.comparePassword(password);
            if(!ismatch) throw new Error("Invalid email or Password");

            const token = user.generateToken();
            const safeUser = {
                id:user._id,
                username:user.username,
                email:user.email,
                avatar:user.avatar
            }
            return {success: true , message: "logged in successfully" , token , user: safeUser};

        }catch(error){
            console.log("Error in login controller:  " , error.message);
            throw new Error(error.message);
        }
}

async function getCurrentUser(userId){
    try{
        const user = await User.findById(userId).select("-password");
        if(!user) throw new Error("user not found");
        const safeUser = {
            id:user._id,
            username:user.username,
            email:user.email,
            avatar:user.avatar
        }
        return {success: true , message: "user found" , user: safeUser};
    }catch(error){
        console.error("Error in get current user controller:", error);
        throw new Error(error.message);
    }
}

export {registerUser , loginuser , getCurrentUser};


