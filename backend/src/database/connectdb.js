import moongose from "mongoose";

const connectDB = async ()=> {
    moongose.connection.on("connected" , ()=> {
        console.log("MongoDB connected");
        console.log("DB Name:", moongose.connection.name);
    });
    console.log("👉 YOUR APP IS CONNECTING TO:", process.env.MONGO_URI);
    await moongose.connect(process.env.MONGODB_URL)
}

export default connectDB;