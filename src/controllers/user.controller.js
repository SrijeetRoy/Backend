import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from "../utils/ApiError.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js";
import {ApiResponse} from "../utils/ApiResponse.js"
const registerUser = asyncHandler(async (req, res) => {
    // get user data from frontend
    // validation - atleast not empty 
    // check if user already exists i.e. username or email already exists in db
    // check for images and avatar
    // upload them to cloudinary
    // create user object - craete entry in db
    // remove password and refresh token fields from response
    // check for user creation
    // return response

    //now how to get user data from frontend 
    // we get it through req.body -- works only for forms or json , it can also come from url , we will see that later
    const {fullName , email , username , password}= req.body
    console.log("email:",email );
    // if(fullName === ""){
    //     throw new ApiError(400,"Full name is required")

    // }
    // either we can check all the fields this way or we can use some array functions 
    if([fullName , email , username , password].some((field)=>field?.trim()==="")){
        throw new ApiError(400,"All fields are required")
    }
    const existedUser= User.findOne({$or:[{email},{username}]})
    if(existedUser){
        throw new ApiError(409,"User already exists")
    }
    const avatarLocalPath=req.files?.avatar[0]?.path;
    const coverImageLocalPath= req.files?.coverImage[0]?.path;
    if(!avatarLocalPath){
        throw new ApiError(400,"Avatar file is required")
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)
    if(!avatar){
        throw new ApiError(400,"Avatar upload failed")
    }
    const user = await User.create({
        fullName,
        avatar :avatar.url,
        coverImage:coverImage.url || "",
        email,
        password,
        username: username.toLowerCase()
    })
    const createdUser= await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if(!createdUser){
        throw new ApiError(500,"Something went wrong while registering the user")
    }
    return res.status(201).json(new ApiResponse(200,createdUser,"User Registered Successfully"))   


})
export {registerUser}