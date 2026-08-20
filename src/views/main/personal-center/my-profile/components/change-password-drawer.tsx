import { LockOutlined, SaveOutlined } from '@ant-design/icons';
import { Button, Col, Drawer, Form, Input, Row, Space } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../hooks/use-profile';

interface ChangePasswordDrawerProps {
  open: boolean;
  onClose: () => void;
}

const ChangePasswordDrawer = ({ open, onClose }: ChangePasswordDrawerProps) => {
  const { t } = useTranslation();
  const [form] = useForm();
  const { changePassword, isSubmitting } = useProfile();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleChangePassword = async (values: any) => {
    if (!values) return;

    try {
      await changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      form.resetFields();
      onClose();
    } catch (error) {
      console.error('Error changing password:', error);
    }
  };

  return (
    <Drawer
      title={t('form.changePassword.title')}
      width={720}
      onClose={onClose}
      open={open}
      bodyStyle={{ paddingBottom: 80 }}
      extra={
        <Space>
          <Button onClick={onClose}>{t('form.changePassword.cancel')}</Button>
          <Button onClick={() => form.submit()} type="primary" icon={<SaveOutlined />} loading={isSubmitting}>
            {t('form.changePassword.submit')}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleChangePassword}>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label={t('form.oldPassword.label')}
              name="oldPassword"
              rules={[{ required: true, message: t('form.oldPassword.required') }]}
            >
              <Input.Password placeholder={t('form.oldPassword.label')} prefix={<LockOutlined />} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label={t('form.newPassword.label')}
              name="newPassword"
              rules={[
                { required: true, message: t('form.newPassword.required') },
                {
                  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).{8,}$/,
                  message: t('form.newPassword.pattern'),
                },
              ]}
            >
              <Input.Password placeholder={t('form.newPassword.label')} prefix={<LockOutlined />} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label={t('form.confirmNewPassword.label')}
              name="confirmNewPassword"
              dependencies={['newPassword']}
              hasFeedback
              rules={[
                { required: true, message: t('form.confirmNewPassword.required') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error(t('form.confirmNewPassword.invalid')));
                  },
                }),
              ]}
            >
              <Input.Password placeholder={t('form.confirmNewPassword.label')} prefix={<LockOutlined />} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};

export default ChangePasswordDrawer;
