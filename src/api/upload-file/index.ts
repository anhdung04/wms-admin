import { rootApiConnector } from '~/connectors';
import { IUploadFileSingleS3Response } from './type';

const ENDPOINT = {
  UPLOAD: 'api/client/uploadFiles/upload_single_s3',
};

class UploadFileApi {
  uploadSingleS3 = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return rootApiConnector.post<IUploadFileSingleS3Response>(ENDPOINT.UPLOAD, formData);
  };
}

export const uploadFileApi = new UploadFileApi();
