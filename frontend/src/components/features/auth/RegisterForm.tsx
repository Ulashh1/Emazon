import React, { useState } from 'react';
import {
  TextField,
  Button,
  FormControl,
  Box,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  useTheme
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  Badge
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../../../hooks/useAuth';

const MotionTextField = motion(TextField);
const MotionButton = motion(Button);
const MotionBox = motion(Box);

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export const RegisterForm = () => {
  const { t } = useTranslation();
  const { register } = useAuth();
  const theme = useTheme();
  
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const formVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: (custom: number) => ({
      y: 0,
      opacity: 1,
      transition: {
        delay: custom * 0.1,
        type: "spring",
        stiffness: 100
      }
    })
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t('auth.errors.nameRequired');
    }
    
    if (!formData.email.trim()) {
      newErrors.email = t('auth.errors.emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('auth.errors.emailInvalid');
    }
    
    if (!formData.password) {
      newErrors.password = t('auth.errors.passwordRequired');
    } else if (formData.password.length < 6) {
      newErrors.password = t('auth.errors.passwordLength');
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('auth.errors.passwordMatch');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      console.log('Kayıt verileri:', {
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      console.log('Kayıt sonucu:', result);
    } catch (err: any) {
      console.error('Register error:', err);
      setServerError(t('auth.errors.registrationFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePasswordVisibility = (field: 'password' | 'confirmPassword') => {
    if (field === 'password') {
      setShowPassword(!showPassword);
    } else {
      setShowConfirmPassword(!showConfirmPassword);
    }
  };

  return (
    <MotionBox
      component="form"
      onSubmit={handleSubmit}
      variants={formVariants}
      initial="hidden"
      animate="visible"
    >
      {serverError && (
        <MotionBox
          custom={0}
          variants={itemVariants}
          mb={2}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 100 }}
        >
          <Alert severity="error">{serverError}</Alert>
        </MotionBox>
      )}

      <FormControl fullWidth sx={{ mb: 2 }}>
        <MotionTextField
          custom={1}
          variants={itemVariants}
          label={t('auth.name')}
          name="name"
          fullWidth
          required
          value={formData.name}
          onChange={handleChange}
          error={!!errors.name}
          helperText={errors.name}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Person color="primary" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '&:hover fieldset': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              },
            },
            '& .MuiInputBase-root': {
              borderRadius: 2,
              overflow: 'hidden',
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: theme.palette.primary.main,
            }
          }}
          whileHover={{ scale: 1.01 }}
          whileFocus={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        />
      </FormControl>

      <FormControl fullWidth sx={{ mb: 2 }}>
        <MotionTextField
          custom={2}
          variants={itemVariants}
          label={t('auth.email')}
          name="email"
          type="email"
          fullWidth
          required
          value={formData.email}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Email color="primary" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '&:hover fieldset': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              },
            },
            '& .MuiInputBase-root': {
              borderRadius: 2,
              overflow: 'hidden',
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: theme.palette.primary.main,
            }
          }}
          whileHover={{ scale: 1.01 }}
          whileFocus={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        />
      </FormControl>

      <FormControl fullWidth sx={{ mb: 2 }}>
        <MotionTextField
          custom={3}
          variants={itemVariants}
          label={t('auth.password')}
          name="password"
          type={showPassword ? 'text' : 'password'}
          fullWidth
          required
          value={formData.password}
          onChange={handleChange}
          error={!!errors.password}
          helperText={errors.password}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Lock color="primary" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label="toggle password visibility"
                  onClick={() => handleTogglePasswordVisibility('password')}
                  edge="end"
                  component={motion.button}
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '&:hover fieldset': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              },
            },
            '& .MuiInputBase-root': {
              borderRadius: 2,
              overflow: 'hidden',
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: theme.palette.primary.main,
            }
          }}
          whileHover={{ scale: 1.01 }}
          whileFocus={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        />
      </FormControl>

      <FormControl fullWidth sx={{ mb: 3 }}>
        <MotionTextField
          custom={4}
          variants={itemVariants}
          label={t('auth.confirmPassword')}
          name="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          fullWidth
          required
          value={formData.confirmPassword}
          onChange={handleChange}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Badge color="primary" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label="toggle confirm password visibility"
                  onClick={() => handleTogglePasswordVisibility('confirmPassword')}
                  edge="end"
                  component={motion.button}
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '&:hover fieldset': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              },
            },
            '& .MuiInputBase-root': {
              borderRadius: 2,
              overflow: 'hidden',
            },
            '& .MuiInputLabel-root.Mui-focused': {
              color: theme.palette.primary.main,
            }
          }}
          whileHover={{ scale: 1.01 }}
          whileFocus={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        />
      </FormControl>

      <MotionBox
        variants={itemVariants}
        custom={5}
      >
        <MotionButton
          type="submit"
          fullWidth
          variant="contained"
          disabled={isLoading}
          sx={{
            mt: 1,
            p: 1.3,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '1rem',
            background: isLoading 
              ? theme.palette.grey[400]
              : `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
            '&:hover': {
              background: isLoading 
                ? theme.palette.grey[400]
                : `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              boxShadow: '0 8px 20px -5px rgba(0,0,0,0.2)'
            }
          }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          {isLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
              {t('common.loading')}
            </Box>
          ) : (
            t('auth.signUp')
          )}
        </MotionButton>
      </MotionBox>
    </MotionBox>
  );
};
