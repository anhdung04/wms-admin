import { SaveOutlined, LockOutlined, CameraOutlined, HomeOutlined } from '@ant-design/icons';
import { Button, Col, Form, Input, Row, Spin, Upload, notification, Flex, Space } from 'antd';
import { UploadChangeParam } from 'antd/es/upload';
import { useForm } from 'antd/es/form/Form';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from './hooks/use-profile';
import ChangePasswordDrawer from './components/change-password-drawer';
import './styles.css';
import BaseCard from '~/components/base-card';
import { useAccountStore } from '../../../../store';

export default function Profile() {
  const { t } = useTranslation();
  const [form] = useForm();
  const { userInfo, isLoading, isSubmitting, updateUserInfo, uploadAvatar } = useProfile();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [originalAvatar, setOriginalAvatar] = useState<string | null>(null);
  const [changePasswordDrawerOpen, setChangePasswordDrawerOpen] = useState(false);
  const currentAccount = useAccountStore();
  useEffect(() => {
    if (userInfo) {
      form.setFieldsValue({
        username: userInfo.username,
        fullName: userInfo.fullName,
      });
      const userAvatar = userInfo.avatar || null;
      setAvatar(userAvatar);
      setOriginalAvatar(userAvatar);
    }
  }, [userInfo, form]);

  const handleUpload = useCallback(
    async (info: UploadChangeParam) => {
      try {
        if (!info.fileList.length) {
          setAvatar(null);
          return;
        }
        const file = info.fileList[0].originFileObj;
        if (!file) return;

        // Validate file type
        const isImage = file.type.startsWith('image/');
        if (!isImage) {
          notification.error({
            message: t('form.avatar.required'),
            description: 'Chỉ được upload file ảnh',
          });
          return;
        }

        // Validate file size (max 2MB)
        const isLt2M = file.size / 1024 / 1024 < 2;
        if (!isLt2M) {
          notification.error({
            message: t('form.avatar.required'),
            description: 'Kích thước ảnh không được vượt quá 2MB',
          });
          return;
        }

        const avatarUrl = await uploadAvatar(file);
        setAvatar(avatarUrl);
      } catch (error) {
        console.error('Error uploading avatar:', error);
      }
    },
    [uploadAvatar, t],
  );

  const handleUpdate = useCallback(
    async (values: any) => {
      if (!values) return;

      try {
        const payload: any = {
          fullName: values.fullName?.trim(),
          username: values.username?.trim(),
          id: currentAccount?.id,
          defaultWarehouseId: values.defaultWarehouseId,
        };

        // Chỉ gửi avatar nếu có thay đổi
        if (avatar !== originalAvatar) {
          payload.avatar = avatar;
        }

        await updateUserInfo(payload);
        window.location.reload();
      } catch (error) {
        console.error('Error updating profile:', error);
      }
    },
    [avatar, originalAvatar, updateUserInfo, currentAccount?.id],
  );

  if (isLoading) {
    return (
      <div className="profile-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <BaseCard title={t('form.profile.title')}>
      <Form form={form} layout="vertical" onFinish={handleUpdate}>
        <div className="avatar-upload-wrapper">
          <div className="avatar-upload-container">
            <Upload
              className="avatar-upload"
              listType="picture-card"
              showUploadList={false}
              beforeUpload={file => {
                const isImage = file.type.startsWith('image/');
                if (!isImage) {
                  notification.error({
                    message: 'Thất bại',
                    description: 'Chỉ được upload file ảnh',
                  });
                  return Upload.LIST_IGNORE;
                }
                const isLt2M = file.size / 1024 / 1024 < 2;
                if (!isLt2M) {
                  notification.error({
                    message: 'Thất bại',
                    description: 'Kích thước ảnh không được vượt quá 2MB',
                  });
                  return Upload.LIST_IGNORE;
                }
                return true;
              }}
              onChange={handleUpload}
            >
              {avatar ? (
                <img src={avatar} alt="avatar" />
              ) : (
                <div style={{ fontSize: 40, color: '#999' }}>
                  <CameraOutlined />
                </div>
              )}
            </Upload>
            <div className="avatar-badge">
              <CameraOutlined />
            </div>
          </div>
        </div>

        <Row gutter={24}>
          <Col xs={24} md={24}>
            <Form.Item className="profile-form-item" label={t('form.username.label')} name="username">
              <Input placeholder={t('form.username.label')} disabled size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={24}>
            <Form.Item
              className="profile-form-item"
              label={t('form.fullname.label')}
              name="fullName"
              rules={[{ required: true, message: t('form.fullname.required') }]}
            >
              <Input placeholder={t('form.fullname.label')} size="large" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="defaultWarehouseId"
              label={
                <Space>
                  <HomeOutlined />
                  {t('form.profile.defaultWarehouse')}
                </Space>
              }
            >
            </Form.Item>
          </Col>
        </Row>

        <Flex gap={16}>
          <Button size="large" type="primary" htmlType="submit" icon={<SaveOutlined />} loading={isSubmitting}>
            {t('form.profile.description')}
          </Button>
          <Button size="large" icon={<LockOutlined />} onClick={() => setChangePasswordDrawerOpen(true)}>
            {t('form.changePassword.button')}
          </Button>
        </Flex>
      </Form>
      <ChangePasswordDrawer open={changePasswordDrawerOpen} onClose={() => setChangePasswordDrawerOpen(false)} />
    </BaseCard>
  );
}
