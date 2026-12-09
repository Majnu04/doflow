import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, register } from '../src/store/slices/authSlice';
import { AppDispatch, RootState } from '../src/store';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser, FiArrowRight, FiEye, FiEyeOff, FiCheck } from 'react-icons/fi';
import { FaGoogle, FaGithub, FaLinkedin } from 'react-icons/fa';
import { Button, Input } from '../src/components/ui';
import api from '../src/utils/api';

const AuthPageNew: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showOtpStep, setShowOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.auth);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const { data } = await api.post('/auth/send-otp', formData);

      if (data.success) {
        toast.success('OTP sent to your email!');
        setShowOtpStep(true);
      } else {
        toast.error(data.message || 'Failed to send OTP');
      }
    } catch (err: any) {
      toast.error('Failed to send OTP. Please try again.');
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      const { data } = await api.post('/auth/verify-otp', { email: formData.email, otp });

      if (data.success) {
        toast.success('Registration successful! Welcome to DoFlow!');
        
        // Store token and user data
        if (data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
        }

        // Redirect to home
        setTimeout(() => {
          window.location.hash = '/';
          window.location.reload();
        }, 1000);
      } else {
        toast.error(data.message || 'Invalid OTP');
      }
    } catch (err: any) {
      toast.error('Verification failed. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (isLogin) {
        const result = await dispatch(login({ email: formData.email, password: formData.password })).unwrap();
        toast.success('Login successful! Welcome back!');
        
        // Show verification reminder if email not verified
        if (!result.isEmailVerified) {
          setTimeout(() => {
            toast('📧 Reminder: Please verify your email for full account access.');
          }, 1500);
        }
        
        window.location.hash = '/';
      } else {
        // Signup with OTP - call handleSendOTP instead
        await handleSendOTP(e);
      }
    } catch (err: any) {
      toast.error(err || 'Authentication failed. Please try again.');
    }
  };

  const handleResendOTP = async () => {
    try {
      const { data } = await api.post('/auth/send-otp', formData);

      if (data.success) {
        toast.success('New OTP sent!');
        setOtp('');
      } else {
        toast.error(data.message || 'Failed to resend OTP');
      }
    } catch (err: any) {
      toast.error('Failed to resend OTP');
    }
  };

  const handleBackToForm = () => {
    setShowOtpStep(false);
    setOtp('');
  };

  const features = [
    { icon: <FiCheck className="w-5 h-5" />, text: 'Learn from Industry Experts' },
    { icon: <FiCheck className="w-5 h-5" />, text: 'Access 500+ HD Video Courses' },
    { icon: <FiCheck className="w-5 h-5" />, text: 'Study at Your Own Pace' },
    { icon: <FiCheck className="w-5 h-5" />, text: 'Earn Recognized Certificates' }
  ];

  const stats = [
    { value: '50K+', label: 'Students' },
    { value: '500+', label: 'Courses' },
    { value: '100+', label: 'Instructors' }
  ];

  return (
    <div className="min-h-[calc(100vh-76px)] flex items-center justify-center px-4 sm:px-6 py-8 md:py-12 bg-light-bg dark:bg-dark-bg transition-colors duration-300">
      {/* Auth Container */}
      <div className="w-full max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        {/* Left Side - Branding */}
        <div className="hidden lg:block lg:pr-2">
          <div className="max-w-lg space-y-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-display font-bold mb-4 text-light-text dark:text-dark-text">
                Welcome to <span className="text-brand-primary">DoFlow</span>
              </h1>
              <p className="text-lg text-light-textSecondary dark:text-dark-textSecondary leading-relaxed">
                Join thousands of students mastering in-demand skills with our premium courses.
              </p>
            </div>

            <div className="space-y-3">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 text-light-textSecondary dark:text-dark-textSecondary"
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                    {feature.icon}
                  </div>
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-6">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border rounded-lg p-3 text-center"
                >
                  <div className="text-2xl font-bold text-brand-primary">{stat.value}</div>
                  <div className="text-sm text-light-textMuted dark:text-dark-muted">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="w-full max-w-md mx-auto lg:mx-0 lg:justify-self-end">
          <div className="bg-light-card dark:bg-dark-card border border-light-border dark:border-dark-border rounded-xl p-5 sm:p-7 md:p-8 shadow-sm dark:shadow-dark-md transition-colors duration-300">
            <div className="flex gap-2 mb-6 p-1 bg-light-cardAlt dark:bg-dark-cardAlt rounded-lg">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 px-6 rounded-md font-medium transition-all ${
                  isLogin
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-light-textMuted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 px-6 rounded-md font-medium transition-all ${
                  !isLogin
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-light-textMuted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text'
                }`}
              >
                Sign Up
              </button>
            </div>

            <div className="mb-6">
              <h2 className="text-2xl font-display font-bold text-light-text dark:text-dark-text mb-2">
                {isLogin ? 'Welcome Back!' : (showOtpStep ? 'Verify OTP' : 'Create Account')}
              </h2>
              <p className="text-light-textSecondary dark:text-dark-textSecondary">
                {isLogin
                  ? 'Sign in to continue your learning journey'
                  : (showOtpStep
                      ? `Enter the 6-digit OTP sent to ${formData.email}`
                      : 'Start your journey to success today')}
              </p>
            </div>

            {/* OTP Verification Form */}
            {!isLogin && showOtpStep ? (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-light-text dark:text-dark-text">
                    Enter OTP
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full px-4 py-3 text-center text-2xl font-bold tracking-widest border border-light-border dark:border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text"
                    autoFocus
                  />
                  <p className="text-xs text-light-textMuted dark:text-dark-muted text-center">
                    OTP is valid for 10 minutes
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                  className="w-full"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Register'}
                </Button>

                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={handleBackToForm}
                    className="text-light-textSecondary dark:text-dark-textSecondary hover:text-brand-primary transition-colors"
                  >
                    ← Back to form
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    className="text-brand-primary hover:underline"
                  >
                    Resend OTP
                  </button>
                </div>
              </form>
            ) : (
              /* Regular Login/Signup Form */
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full Name"
                    icon={<FiUser className="w-5 h-5" />}
                    label="Full Name"
                    required
                  />
                )}

                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  icon={<FiMail className="w-5 h-5" />}
                  label="Email Address"
                  required
                />

                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    icon={<FiLock className="w-5 h-5" />}
                    label="Password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 bottom-[13px] text-light-textMuted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                  </button>
                </div>

                {isLogin && (
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 text-light-textSecondary dark:text-dark-textSecondary cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-light-border dark:border-dark-border accent-brand-primary"
                      />
                      <span>Remember me</span>
                    </label>
                    <a href="/#/forgot-password" className="text-brand-primary hover:text-brand-primaryHover transition-colors">
                      Forgot Password?
                    </a>
                  </div>
                )}

                {!isLogin && (
                  <div className="text-xs text-light-textMuted dark:text-dark-muted">
                    By signing up, you agree to receive a verification email to complete your registration.
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isLoading}
                  icon={<FiArrowRight />}
                  className="w-full"
                >
                  {isLogin ? 'Sign In' : 'Send OTP'}
                </Button>
              </form>
            )}

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-light-border dark:border-dark-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-light-card dark:bg-dark-card text-light-textMuted dark:text-dark-muted">Or continue with</span>
              </div>
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { name: 'Google', Icon: FaGoogle, color: 'hover:border-brand-primary' },
                { name: 'GitHub', Icon: FaGithub, color: 'hover:border-light-text dark:hover:border-dark-text' },
                { name: 'LinkedIn', Icon: FaLinkedin, color: 'hover:border-brand-primary' }
              ].map(({ name, Icon, color }) => (
                <button
                  key={name}
                  className={`p-3 bg-light-cardAlt dark:bg-dark-cardAlt border border-light-border dark:border-dark-border rounded-lg hover:bg-light-card dark:hover:bg-dark-card ${color} transition-all`}
                  title={name}
                  aria-label={`Continue with ${name}`}
                >
                  <Icon className="w-5 h-5 mx-auto text-light-textSecondary dark:text-dark-muted" />
                </button>
              ))}
            </div>

            <p className="text-center text-light-textSecondary dark:text-dark-textSecondary mt-6">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-brand-primary hover:text-brand-primaryHover font-semibold transition-colors"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPageNew;
