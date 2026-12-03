import multer from 'multer'


const storage = multer.memoryStorage()

const sendCloud = multer({
    storage,
    limits:{
        fileSize:1024 * 1024 * 10.5   // 10MB
    }
})

export default sendCloud