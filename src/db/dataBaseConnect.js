import mongoose from "mongoose";

const dataBaseConnect = async()=>{

    try{
        const connectionInstance = await mongoose.connect(process.env.MONGODB);
        console.log(`Db connect ${connectionInstance.connection.host}`);

    }catch(error){
        console.log(`Mongodb connection Error. for These Error:- ${error}`);
        process.exit(1);
    }

}

export default dataBaseConnect;