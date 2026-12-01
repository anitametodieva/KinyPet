import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { decode } from "base64-arraybuffer";

import { supabase } from "./supabase";

const BUCKET = "profile-photos";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const IMAGE_SIZE = 1024;

// Prepare a square JPEG image before uploading.
async function prepareProfilePhoto(photo) {
  const context = ImageManipulator.ImageManipulator.manipulate(photo.uri);

  const image = await context.renderAsync();

  const size = Math.min(image.width, image.height);

  const cropContext = ImageManipulator.ImageManipulator.manipulate(image);

  cropContext.crop({
    originX: Math.floor((image.width - size) / 2),
    originY: Math.floor((image.height - size) / 2),
    width: size,
    height: size,
  });

  if (size > IMAGE_SIZE) {
    cropContext.resize({
      width: IMAGE_SIZE,
      height: IMAGE_SIZE,
    });
  }

  const resizedImage = await cropContext.renderAsync();

  return resizedImage.saveAsync({
    compress: 0.85,
    format: ImageManipulator.SaveFormat.JPEG,
  });
}

// Upload a profile photo to private Supabase Storage.
export async function uploadProfilePhoto(photo, userId) {
  if (!photo?.uri) {
    throw new Error("No photo selected.");
  }

  if (!userId) {
    throw new Error("User is not authenticated.");
  }

  const preparedPhoto = await prepareProfilePhoto(photo);

  const fileInfo = await FileSystem.getInfoAsync(preparedPhoto.uri);

  if (!fileInfo.exists) {
    throw new Error("The selected photo could not be found.");
  }

  if (fileInfo.size > MAX_FILE_SIZE) {
    throw new Error("The profile photo must be smaller than 5 MB.");
  }

  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  const filePath = `${userId}/${uniqueId}.jpg`;

  const base64 = await FileSystem.readAsStringAsync(preparedPhoto.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, decode(base64), {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return filePath;
}

// Generate a temporary URL for a private profile photo.
export async function getProfilePhotoUrl(filePath) {
  if (!filePath) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(filePath, 60 * 60);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

// Delete a profile photo belonging to the current user.
export async function deleteProfilePhoto(filePath, userId) {
  if (!filePath || !userId) {
    return;
  }

  if (!filePath.startsWith(`${userId}/`)) {
    return;
  }

  const { error } = await supabase.storage.from(BUCKET).remove([filePath]);

  if (error) {
    throw error;
  }
}
