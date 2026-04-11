import React, { useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, Eye, EyeOff, UserPlus, Shield, TreeDeciduous, Sparkles, User, MapPin, Phone, Camera, Upload } from 'lucide-react';
import signupPageImage from '../../assets/signupImage.jpg';
import LogoImage from '../../assets/logo.png';
import Navbar from '../../components/Navbar';

const SignUpPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    Email: "",
    phone: "",
    address: "",
    password: ""
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [signupError, setSignupError] = useState("");

  const validate = () => {
    const e = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+[\]{}|;:'",.<>?/`~])[A-Za-z\d!@#$%^&*()\-_=+[\]{}|;:'",.<>?/`~]{8,}$/;

    if (!form.Email || !emailRegex.test(form.Email)) {
      e.Email = "A valid Email address is required";
    }
    if (!form.firstName || form.firstName.length < 2) {
      e.firstName = "First name must be at least 2 characters";
    }
    if (!form.lastName || form.lastName.length < 2) {
      e.lastName = "Last name must be at least 2 characters";
    }
    if (!form.address || form.address.length < 2) {
      e.address = "Address must be at least 2 characters";
    }
    if (!form.phone || form.phone.length < 10) {
      e.phone = "Phone number must be at least 10 characters";
    }
    if (!form.password || !passwordRegex.test(form.password)) {
      e.password = "Password must be at least 8 characters long, including uppercase, lowercase, number, and special character.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setSignupError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('firstName', form.firstName);
      formData.append('lastName', form.lastName);
      formData.append('Email', form.Email);
      formData.append('phone', form.phone);
      formData.append('address', form.address);
      formData.append('password', form.password);
      if (image) {
        formData.append('image', image);
      }

      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/signup`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.status === 201) {
        toast.success(response.data.message || "Registered successfully. OTP sent to email.");
        navigate("/verify-email", { state: { email: form.Email } });
      }
    } catch (err) {
      console.error("Signup error", err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "Registration failed. Please try again later.";

      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        setSignupError(err.response.data.errors.join(", "));
      } else {
        setSignupError(errorMessage);
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 flex items-center justify-center p-4 pt-24">
        <ToastContainer />
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-80 h-80 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        </div>

        <div className="relative w-full max-w-6xl bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-emerald-100/50">
          <div className="flex flex-col lg:flex-row-reverse">
            {/* Form Section */}
            <div className="flex-1 p-8 lg:p-12 overflow-y-auto max-h-[90vh] custom-scrollbar">

              <div className="mb-8 text-center flex flex-col items-center">
                <div className="flex justify-center items-center mb-2">
                  <img src={LogoImage} alt="EverGreen Logo" className="h-30 w-60 object-contain drop-shadow-[0_2px_10px_rgba(34,197,94,0.3)]" />
                </div>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  Ready to make a <span className="bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">Difference?</span>
                </h2>

                <p className="text-gray-600 text-lg mt-3">
                  Create an account and start your journey.
                </p>
              </div>

              {signupError && (
                <div className="mb-4 text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2 text-sm">
                  {signupError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Profile Image Upload */}
                <div className="flex flex-col items-center mb-6">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-full border-2 border-emerald-100 overflow-hidden bg-emerald-50 flex items-center justify-center">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-12 h-12 text-emerald-200" />
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 bg-emerald-600 p-2 rounded-full text-white cursor-pointer hover:bg-emerald-700 transition-colors shadow-lg group-hover:scale-110 transition-transform duration-200">
                      <Camera className="w-4 h-4" />
                      <input type="file" className="hidden" accept="image/*" onChange={onFileChange} />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Upload Profile Picture (Optional)</p>
                </div>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="space-y-2 flex-1">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <User className="w-4 h-4 text-emerald-500" />
                      First Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="firstName"
                        value={form.firstName}
                        onChange={onChange}
                        placeholder="Dineth"
                        className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                        required
                      />
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                    {errors.firstName && (
                      <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
                    )}
                  </div>

                  <div className="space-y-2 flex-1">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <User className="w-4 h-4 text-emerald-500" />
                      Last Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="lastName"
                        value={form.lastName}
                        onChange={onChange}
                        placeholder="Akash"
                        className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                        required
                      />
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                    {errors.lastName && (
                      <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-emerald-500" />
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      name="Email"
                      value={form.Email}
                      onChange={onChange}
                      placeholder="dineth@example.com"
                      className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                      required
                    />
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                  {errors.Email && (
                    <p className="text-red-500 text-xs mt-1">{errors.Email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-500" />
                    Phone Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={onChange}
                      placeholder="1234567890"
                      className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                      required
                    />
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                  {errors.phone && (
                    <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                    Address
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={onChange}
                      placeholder="123 Green Valley"
                      className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                      required
                    />
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                  {errors.address && (
                    <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-500" />
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={onChange}
                      placeholder="Strong password"
                      className="w-full px-4 py-3 pl-11 pr-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                      required
                    />
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-emerald-700 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      Sign Up
                    </>
                  )}
                </button>

                <p className="text-center text-gray-600 mt-4">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
                  >
                    Log in!
                  </button>
                </p>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                  <TreeDeciduous className="w-3 h-3" />
                  <span>Plant trees, earn XP, make Earth greener</span>
                  <Shield className="w-3 h-3" />
                </div>
              </div>
            </div>

            <div className="relative lg:w-1/2 overflow-hidden min-h-[300px] lg:min-h-full rounded-t-3xl lg:rounded-l-3xl lg:rounded-tr-none">
              <img
                src={signupPageImage}
                alt="Lush green forest"
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&h=1000&fit=crop';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-emerald-900/40"></div>
            </div>
          </div>
        </div>

        <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #a7f3d0;
          border-radius: 10px;
        }
      `}</style>
      </div>
    </div>
  );
};

export default SignUpPage;
