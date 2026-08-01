import moongose from "mongoose";

const connectDB = async ()=> {
    try{
        moongose.connection.on("connected" , ()=> {
        console.log("MongoDB connected");
        console.log("DB Name:", moongose.connection.name);
    });
    // console.log("👉 YOUR APP IS CONNECTING TO:", process.env.MONGODB_URL);
    await moongose.connect(process.env.MONGODB_URL)
    }catch(error){
        console.error(error);
    }
    
}

export default connectDB;