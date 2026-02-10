import {StreamChat} from "stream-chat";
import 'dotenv/config';

const apikey = process.env.STREAM_API_KEY;
const apisecret = process.env.STREAM_API_SECRET;

if(!apikey ||  !apisecret){
    console.error("stream api key or secret missing");
}

const streamClient =  StreamChat.getInstance(apikey , apisecret);

export const  upsertStreamUser = async (userData) =>{
    try{
        await streamClient.upsertUser(userData);
        return userData

    } catch(error){
        console.error("error upserting stream user : ",error);
    }
}

// todo: do it later 
export const generateStreamToken = (userId) => {
  try {
    // ensure userId is a string
    const userIdStr = userId.toString();
    return streamClient.createToken(userIdStr);
  } catch (error) {
    console.error("Error generating Stream token:", error);
  }
};