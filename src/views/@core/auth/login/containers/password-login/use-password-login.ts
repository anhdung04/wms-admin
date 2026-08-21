import { Form } from 'antd';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { PasswordLoginReq } from '~/api/auth';
import { useToat } from '~/hooks';
import { useAuthStore } from '~/store';
import { LOGIN_PATH } from '~/views/@core/core.path';

function resolveRedirect(raw: string | null): string {
  const home = import.meta.env.VITE_BASE_HOME_PATH;
  if (!raw || !raw.startsWith('/') || raw === LOGIN_PATH || raw.startsWith('//')) {
    return home;
  }
  return raw;
}

export const usePasswordLogin = () => {
  const [loading, setLoading] = useState(false);
  const [passwordLoginForm] = Form.useForm();
  const toast = useToat();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);

  const handleFinish = async (values: PasswordLoginReq) => {
    setLoading(true);
    try {
      await login({
        username: values.username.trim(),
        password: values.password,
      });
      toast.success('authority.loginSuccess');
      navigate(resolveRedirect(searchParams.get('redirect')), { replace: true });
    } catch (error) {
      toast.handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    passwordLoginForm,
    handleFinish,
  };
};
