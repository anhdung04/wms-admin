import { useCallback, useEffect, useState } from 'react';
import { message } from 'antd';

import type { ChangePasswordReq, UpdateUserInfoDto, UserInfoType } from '~/api/auth';
import { uploadFileApi } from '~/api/upload-file';

interface ProfileState {
  userInfo: UserInfoType | null;
  isLoading: boolean;
  isSubmitting: boolean;
}

const initialState: ProfileState = {
  userInfo: null,
  isLoading: false,
  isSubmitting: false,
};

export const useProfile = () => {
  const [state, setState] = useState<ProfileState>(initialState);

  const loadUserInfo = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      // const userInfo = await authApi.getUserInfo();
      // setState((prev) => ({
      //   ...prev,
      //   userInfo,
      //   isLoading: false,
      // }));
      console.log('userInfo');
    } catch (error: any) {
      setState(prev => ({ ...prev, isLoading: false }));
      message.error(error?.message || 'Không thể tải thông tin người dùng');
    }
  }, []);

  const updateUserInfo = useCallback(async (data: UpdateUserInfoDto) => {
    setState(prev => ({ ...prev, isSubmitting: true }));
    try {
      // const updatedUserInfo = await authApi.updateUserInfo(data);
      // setState((prev) => ({
      //   ...prev,
      //   userInfo: updatedUserInfo,
      //   isSubmitting: false,
      // }));
      // message.success("Cập nhật thông tin thành công");
      // return updatedUserInfo;
      console.log('updateUserInfo', data);
    } catch (error: any) {
      setState(prev => ({ ...prev, isSubmitting: false }));
      message.error(error?.message || 'Cập nhật thông tin thất bại');
      throw error;
    }
  }, []);

  const uploadAvatar = useCallback(async (file: File) => {
    try {
      const result = await uploadFileApi.uploadSingleS3(file);
      return result.Location;
    } catch (error: any) {
      message.error(error?.message || 'Tải ảnh thất bại, vui lòng thử lại');
      throw error;
    }
  }, []);

  const changePassword = useCallback(async (data: ChangePasswordReq) => {
    setState(prev => ({ ...prev, isSubmitting: true }));
    try {
      // const result = await authApi.changePassword(data);
      // setState((prev) => ({ ...prev, isSubmitting: false }));
      // message.success("Đổi mật khẩu thành công");
      // return result;
      console.log('changePassword', data);
    } catch (error: any) {
      setState(prev => ({ ...prev, isSubmitting: false }));
      message.error(error?.message || 'Đổi mật khẩu thất bại, vui lòng thử lại');
      throw error;
    } finally {
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  }, []);

  useEffect(() => {
    loadUserInfo();
  }, [loadUserInfo]);

  return {
    userInfo: state.userInfo,
    isLoading: state.isLoading,
    isSubmitting: state.isSubmitting,
    loadUserInfo,
    updateUserInfo,
    uploadAvatar,
    changePassword,
  };
};
