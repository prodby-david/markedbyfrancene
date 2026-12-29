import { describe, expect, it, vi } from 'vitest';
import { presignAndUploadFile } from './clientMediaUpload';

const uploadFileToPresignedUrlMock = vi.fn().mockResolvedValue(undefined);

vi.mock('../../../api/clientPortal.api', () => ({
  uploadFileToPresignedUrl: (...args: unknown[]) =>
    uploadFileToPresignedUrlMock(...args),
}));

describe('clientMediaUpload', () => {
  it('sends file metadata to presign and returns only object_key for finalize', async () => {
    const file = new File(['png-data'], 'receipt.png', { type: 'image/png' });
    const presignResponse = {
      upload_url: 'https://storage.example.test/upload',
      object_key: 'private/staging/deposits/b1/u1.png',
      headers: { 'Content-Type': 'image/png' },
    };
    const requestPresign = vi.fn().mockResolvedValue(presignResponse);

    const result = await presignAndUploadFile(file, requestPresign);

    expect(requestPresign).toHaveBeenCalledWith({
      file_name: 'receipt.png',
      mime_type: 'image/png',
      file_size_bytes: file.size,
    });
    expect(uploadFileToPresignedUrlMock).toHaveBeenCalledWith(
      presignResponse,
      file,
    );
    expect(result).toEqual({
      object_key: 'private/staging/deposits/b1/u1.png',
    });
  });
});
