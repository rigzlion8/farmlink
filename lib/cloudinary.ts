import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const uploadToCloudinary = async (
  file: File | Buffer,
  folder: string = 'farmlink'
): Promise<string> => {
  try {
    const buffer = file instanceof File ? await file.arrayBuffer() : file
    const base64 = Buffer.from(buffer).toString('base64')
    const dataURI = `data:image/jpeg;base64,${base64}`

    const result = await cloudinary.uploader.upload(dataURI, {
      folder,
      resource_type: 'auto',
    })

    return result.secure_url
  } catch (error) {
    console.error('Cloudinary upload error:', error)
    throw new Error('Failed to upload image')
  }
}

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error('Cloudinary delete error:', error)
    throw new Error('Failed to delete image')
  }
}

export { cloudinary }

