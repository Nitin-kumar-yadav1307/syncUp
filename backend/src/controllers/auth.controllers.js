import { upsertStreamUser } from "../lib/stream.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

export async function signup (req,res){
    
    const { email, fullName , password} = req.body;
     try{
        if(!email || !password || !fullName){
            return res.status(400).json({message :  " All fields are required "});
        }
        if(password.length < 6){
             return res.status(400).json({message :  " password must be at least 6 characters  "});
        }
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
    }

    const existingUser =  await User.findOne({email});
    if(existingUser){
        return res.status(400).json({ message: "user already exist" });
    }
  const seed = Math.random().toString(36).substring(2, 10);
const randomAvatar = `https://api.dicebear.com/9.x/micah/svg?seed=${seed}`;


    const newUser = await User.create({
        email,
        fullName,
        password,
        profilePic:randomAvatar
    }) ;

   try {
  await upsertStreamUser({
    id: newUser._id.toString(),
    name: newUser.fullName,
    image: newUser.profilePic || "",
  });

  console.log(" Stream user created for", newUser.fullName);
} catch (error) {
  console.log(" Stream user creation failed:", error.message);
}


    const  token =  jwt.sign({userId:newUser._id},process.env.JWT_SECRET,{
        expiresIn: "7d"
    });

    res.cookie('jwt',token,{
        maxAge :  7*24*60*60*100,
        httpOnly : true , // prevent XSS attacks
        sameSite :"strict",// prevent CSRF attacks
        secure : process.env.NODE_ENV === "production",

    })

    res.status(201).json({ success : true , user : newUser});

     }
     catch(error){
          console.log("error in signup controller",error);
          res.status(500).json({ message : "internal server error"});
     }

}

export  async function login (req,res){
    const { email,  password} = req.body;

   try{
if(!email || !password ){
            return res.status(400).json({message :  " All fields are required "});
        }
     const user =  await User.findOne({email});
     if(!user){
        return res.status(400).json({ message: "invalid email or password" });
    }

    const isPasswordCorrect = await user.matchPassword(password);
    if(!isPasswordCorrect){
        return res.status(401).json({ message:"invalid email or password"});
    }

    const  token =  jwt.sign({userId:user._id},process.env.JWT_SECRET,{
        expiresIn: "7d"
    });

    res.cookie("jwt", token, {
  maxAge: 7 * 24 * 60 * 60 * 1000, //
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
});

    res.status(200).json({ success : true , user });

   }   catch(error){
          console.log("error in login controller",error);
          res.status(500).json({ message : "internal server error"});
     }
}

export function logout (req,res){
   res.clearCookie("jwt");
   res.status(200).json({success: true,message:"logout successfully"})
    res.send("logout");

}

export async function onboard(req, res) {
  try {
    const userId = req.user._id;

    const {
      fullName,
      bio,
      nativeLanguage,
      learningLanguage,
      location,
      profilePic,
    } = req.body;

    if (!fullName || !bio || !nativeLanguage || !learningLanguage || !location) {
      return res.status(400).json({
        message: "All fields are required",
        missingFields: [
          !fullName && "fullName",
          !bio && "bio",
          !nativeLanguage && "nativeLanguage",
          !learningLanguage && "learningLanguage",
          !location && "location",
        ].filter(Boolean),
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        fullName,
        bio,
        nativeLanguage,
        learningLanguage,
        location,
        profilePic,
        isOnboarded: true,
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // update stream user
    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePic || "",
      });

      console.log(
        ` Stream user updated after onboarding for ${updatedUser.fullName}`
      );
    } catch (error) {
      console.log(
        " Error updating stream user during onboarding:",
        error.message
      );
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Onboarding error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
