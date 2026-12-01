import express from 'express'
import sendCloud from '../middlewares/upload.middleware.js'
import { getSongController, songController } from '../controllers/song.controller.js'

const songRouter = express.Router()

/**
 * - http://localhost:5000/api/song
 * - POST
 * - FormData
 */

songRouter.post("/",sendCloud.single("song"),songController)

songRouter.get("/",getSongController)


export default songRouter