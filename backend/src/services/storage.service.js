import imagekit from 'imagekit'

const storageInstance = new imagekit({
    urlEndpoint:process.env.IMAGEKIT_URL_ENDPOINTS,
    privateKey:process.env.IMAGEKIT_PRIVATE_KEY,
    publicKey:process.env.IMAGEKIT_PUBLIC_KEY
})


const uploadFiled = async(buffer,fileName,folder)=>{
    const option = {
        file:buffer,
        fileName:fileName,
        folder: folder
    }

    const result = await storageInstance.upload(option)
    return result
}

export default uploadFiled