import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema =new mongoose.Schema({
    username: {type: String, required: true , trim: true},
    email: {type : String, required: true, unique: true, lowercase: true, trim: true},
    password: {type: String , required: true , minLength: 8},
    avatar: {type: String, default: ""}
}, {timestamps: true})

userSchema.pre("save", async function(next){
    if(!this.isModified("password")){
        return ;
    }
    else{
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password , this.password);
}

userSchema.methods.generateToken = function(){
    const token = jwt.sign({id: this._id} , process.env.JWT_SECRET,{expiresIn: "30d"});
    return token;
}


const User = mongoose.model("User", userSchema)
export default User;