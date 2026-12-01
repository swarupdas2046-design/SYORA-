import songModel from "../models/song.model.js";
import uploadFiled from "../services/storage.service.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import id3 from "node-id3";

export const songController = asyncHandler(async (req, res) => {
  console.log("from PostMan:---->", req.file);
  const { mood } = req.body;
  const songBuffer = req.file.buffer;
  const originalName = req.file.originalname;

  const tags = id3.read(songBuffer);
  console.log("id3:---->", tags);

  const [songFile, posterFile] = await Promise.all([
    uploadFiled(songBuffer, tags.title + ".mp3", "SYORa/Songs"),
    uploadFiled(tags.image.imageBuffer, tags.title + ".jpg", "SYORa/posters"),
  ]);

  const newSong = await songModel.create({
    title: tags.title,
    url: songFile.url,
    posterUrl: posterFile.url,
    mood,
  });

  return res
    .status(201)
    .json(new ApiResponse("Song Uploaded SuccessFully", newSong));
});


export const getSongController = asyncHandler(async(req,res)=>{
    const {mood} = req.query;

    const songs = await songModel.findOne({mood:mood})

    return res.status(200).json(new ApiResponse("Songs fetched successfully",songs))
})