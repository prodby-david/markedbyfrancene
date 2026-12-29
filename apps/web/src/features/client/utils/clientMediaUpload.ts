import { uploadFileToPresignedUrl } from '../../../api/clientPortal.api';
import type {
  PresignUploadRequest,
  PresignUploadResponse,
} from '../../../shared/types/client.types';

export async function presignAndUploadFile(
  file: File,
  requestPresign: (
    payload: PresignUploadRequest,
  ) => Promise<PresignUploadResponse>,
): Promise<{
  object_key: string;
}> {
  const presign = await requestPresign({
    file_name: file.name,
    mime_type: file.type,
    file_size_bytes: file.size,
  });
  await uploadFileToPresignedUrl(presign, file);
  return {
    object_key: presign.object_key,
  };
}
