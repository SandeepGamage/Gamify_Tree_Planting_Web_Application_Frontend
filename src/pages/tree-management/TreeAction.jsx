import React, { useState, useRef, useEffect } from 'react';
import { Sprout, MapPin, Save, X, ArrowLeft, Camera, Globe, Info, Calendar, LocateFixed, Loader2, ChevronDown, Check, ShieldCheck, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const TreeAction = ({ hideHeader, onSwitchTab, isDarkMode }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [species, setSpecies] = useState('');

  // Location state
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  
  const autocompleteTimer = useRef(null);
  const suggestionRef = useRef(null);
  const countryRef = useRef(null);

  const countries = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
    "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
    "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
    "Denmark", "Djibouti", "Dominica", "Dominican Republic",
    "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
    "Fiji", "Finland", "France",
    "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
    "Haiti", "Honduras", "Hungary",
    "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
    "Jamaica", "Japan", "Jordan",
    "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan",
    "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
    "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
    "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
    "Oman",
    "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
    "Qatar",
    "Romania", "Russia", "Rwanda",
    "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
    "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
    "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
    "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
    "Yemen",
    "Zambia", "Zimbabwe"
  ];

  const filteredCountries = countries.filter(c => 
    c.toLowerCase().includes(countrySearch.toLowerCase())
  );

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (countryRef.current && !countryRef.current.contains(e.target)) {
        setShowCountryDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // GPS auto-detect location
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const detectedCity =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.county ||
            '';
          const detectedCountry = data.address?.country || '';
          setCity(detectedCity);
          setCountry(detectedCountry);
          setIsVerified(true);
          setErrors(prev => ({ ...prev, city: null, country: null }));
          toast.success('Location detected and verified!');
        } catch {
          toast.error('Could not retrieve location details');
        } finally {
          setLocationLoading(false);
        }
      },
      () => {
        toast.error('Location access denied. Please allow location permission.');
        setLocationLoading(false);
      }
    );
  };

  // City autocomplete via Nominatim
  const handleCityChange = (value) => {
    setCity(value);
    setErrors(prev => ({ ...prev, city: null }));
    clearTimeout(autocompleteTimer.current);
    if (value.length < 2) { setCitySuggestions([]); setShowSuggestions(false); return; }
    autocompleteTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&addressdetails=1&limit=5&featuretype=city`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data = await res.json();
        const suggestions = data.map(item => ({
          city: item.address?.city || item.address?.town || item.address?.village || item.name,
          country: item.address?.country || '',
          display: item.display_name
        })).filter(s => s.city);
        setCitySuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } catch {
        setCitySuggestions([]);
      }
    }, 400);
  };

  const handleSelectSuggestion = (suggestion) => {
    setCity(suggestion.city);
    setCountry(suggestion.country);
    setCitySuggestions([]);
    setShowSuggestions(false);
    setIsVerified(true);
    setErrors(prev => ({ ...prev, city: null, country: null }));
  };

  // Location Verification Logic
  const verifyLocation = async () => {
    if (!city.trim() || !country.trim()) return;
    
    setVerifying(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      
      if (data && data.length > 0) {
        setIsVerified(true);
        setErrors(prev => ({ ...prev, city: null, country: null }));
      } else {
        setIsVerified(false);
        // We don't necessarily error here, but we show the status
      }
    } catch (err) {
      console.error("Verification error:", err);
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    // Basic debounce for verification if user stops typing
    if (city.length > 2 && country) {
      const timeout = setTimeout(verifyLocation, 2000);
      return () => clearTimeout(timeout);
    }
  }, [city, country]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      setSelectedFile(file);
      setErrors(prev => ({ ...prev, image: null }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        // Direct AI call on image selection
        identifySpecies(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const identifySpecies = async (base64Image) => {
    const apiKey = import.meta.env.VITE_PLANT_ID_API_KEY;
    
    if (!apiKey || apiKey === 'your_plant_id_api_key_here') {
      console.warn("AI API Key missing in .env");
      return;
    }

    setAiLoading(true);
    setAiPrediction(null);
    const id = toast.loading("AI is identifying the species...");

    try {
      const base64Content = base64Image.split(',')[1];

      // Using fetch instead of axios to avoid global auth interceptors
      const response = await fetch('https://api.plant.id/v2/identify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Api-Key': apiKey
        },
        body: JSON.stringify({
          images: [base64Content],
          modifiers: ["similar_images"],
          plant_details: ["common_names", "taxonomy"]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `API Error: ${response.status}`);
      }

      if (data.suggestions && data.suggestions.length > 0) {
        const topSuggestion = data.suggestions[0];
        setAiPrediction({
          name: topSuggestion.plant_name,
          confidence: topSuggestion.probability,
        });
        
        if (topSuggestion.probability > 0.4) {
          setSpecies(topSuggestion.plant_name);
          toast.update(id, { 
            render: `AI detected: ${topSuggestion.plant_name}`, 
            type: "success", 
            isLoading: false,
            autoClose: 3000 
          });
        } else {
          toast.update(id, { 
            render: "AI is unsure, but found a possible match.", 
            type: "info", 
            isLoading: false,
            autoClose: 3000 
          });
        }
      } else {
        toast.update(id, { 
          render: "AI could not identify this image.", 
          type: "warning", 
          isLoading: false,
          autoClose: 3000 
        });
      }
    } catch (error) {
      console.error("AI Identification failed:", error);
      toast.update(id, { 
        render: `AI error: ${error.message}`, 
        type: "error", 
        isLoading: false,
        autoClose: 5000 
      });
    } finally {
      setAiLoading(false);
    }
  };

  const validateForm = (formData) => {
    const newErrors = {};
    const treeName = formData.get('treeName')?.trim();
    const cityVal = city.trim();       // from state
    const countryVal = country.trim(); // from state
    const description = formData.get('description')?.trim();
    const plantingDate = formData.get('plantingDate');

    if (!selectedFile) newErrors.image = "Tree photo is required";
    if (!treeName) newErrors.treeName = "Tree name is required";
    else if (treeName.length < 3) newErrors.treeName = "Name must be at least 3 characters";

    const species = formData.get('species')?.trim();
    if (!species) newErrors.species = "Species is required";
    else if (species.length < 3) newErrors.species = "Species must be at least 3 characters";

    if (!cityVal) newErrors.city = "City is required";
    if (!countryVal) newErrors.country = "Country is required";

    if (cityVal && countryVal && !isVerified && !verifying) {
      // One last check
      newErrors.city = "Location not verified. Please check the spelling or select from suggestions.";
    }

    if (description && description.length > 500) newErrors.description = "Maximum 500 characters allowed";

    if (!plantingDate) {
      newErrors.plantingDate = "Planting date is required";
    } else {
      const getLocalDateString = (d) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const todayStr = getLocalDateString(new Date());
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      const threeMonthsAgoStr = getLocalDateString(threeMonthsAgo);

      if (plantingDate > todayStr) {
        newErrors.plantingDate = "Date cannot be in the future";
      } else if (plantingDate < threeMonthsAgoStr) {
        newErrors.plantingDate = "Planting date cannot be more than 3 months ago";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    if (!validateForm(formData)) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    setLoading(true);
    const treeName = formData.get('treeName')?.trim();
    const species = formData.get('species')?.trim();
    const description = formData.get('description')?.trim();
    
    let plantingDate = formData.get('plantingDate');
    
    // Fix backend timezone rejection issue for "today"
    const getLocalDateString = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    if (plantingDate === getLocalDateString(new Date())) {
      // Send precise timestamp so backend doesn't perceive it as "future" due to timezone mismatch
      plantingDate = new Date().toISOString(); 
    }

    // city and country come from controlled state, not formData
    
    // Create a new FormData object for the API request
    const apiData = new FormData();
    apiData.append('treeName', treeName);
    apiData.append('species', species);
    apiData.append('description', description || '');
    apiData.append('plantingDate', plantingDate);
    apiData.append('city', city);
    apiData.append('country', country);
    apiData.append('image', selectedFile);

    // Explicitly add userId if available in localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user._id || user.id;
    if (userId) {
      apiData.append('userId', userId);
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/tree/`, apiData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        if (onSwitchTab) {
          onSwitchTab('forest');
        } else {
          navigate('/tree-management/tracking');
        }
      }
    } catch (error) {
      console.error("Error planting tree:", error);
      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      if (status === 401 || status === 403) {
        toast.error("Session expired. Please log in again.");
      } else if (status === 400) {
        toast.error(serverMessage || "Invalid data. Please check your inputs.");
      } else if (status === 500) {
        toast.error("Server error while planting your tree.");
      } else {
        toast.error(serverMessage || "Failed to plant tree.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${!hideHeader ? (isDarkMode ? 'min-h-screen bg-gray-900 p-6 lg:p-10' : 'min-h-screen bg-[#f0fdf4] p-6 lg:p-10') : ''}`}>
      <div className="max-w-3xl mx-auto">
        {!hideHeader && (
          <button
            onClick={() => onSwitchTab ? onSwitchTab('forest') : navigate(-1)}
            className="flex items-center gap-2 text-emerald-700 font-bold mb-8 hover:text-emerald-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
        )}

        <div className={`${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-none' : 'bg-white border-emerald-50 shadow-emerald-900/5'} rounded-3xl shadow-xl overflow-hidden border`}>
          <div className={`${isDarkMode ? 'bg-emerald-700' : 'bg-[#059669]'} px-8 py-6 text-white`}>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <Sprout className="w-8 h-8" />
              Plant a New Tree
            </h1>
            <p className="text-emerald-50 text-sm mt-1">Fill in the details to register your environmental impact.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* LEFT COLUMN: BASIC INFO */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tree Name</label>
                  <input 
                    name="treeName" 
                    className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border ${errors.treeName ? 'border-red-300 ring-2 ring-red-50' : ''} rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all`} 
                    placeholder="e.g. My Oak Tree" 
                  />
                  {errors.treeName && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.treeName}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Species <span className="text-red-400">*</span></label>
                  <div className="relative">
                    <Info className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    <input
                      name="species"
                      value={species}
                      onChange={(e) => setSpecies(e.target.value)}
                      className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border ${errors.species ? 'border-red-300 ring-2 ring-red-50' : ''} rounded-2xl pl-12 pr-12 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all`}
                      placeholder="e.g. Quercus Robur"
                    />
                    {aiLoading && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                      </div>
                    )}
                  </div>
                  {aiPrediction && (
                    <div className={`mt-2 flex items-center gap-2 px-3 py-2 rounded-xl border ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-700'} text-[11px] font-bold animate-in fade-in slide-in-from-top-1`}>
                      <ShieldCheck className="w-3.5 h-3.5" />
                      AI Suggestion: <button type="button" className="underline hover:text-emerald-500 transition-colors" onClick={() => setSpecies(aiPrediction.name)}>{aiPrediction.name}</button> ({(aiPrediction.confidence * 100).toFixed(0)}% Match)
                    </div>
                  )}
                  {errors.species && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.species}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Planting Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    <input
                      name="plantingDate"
                      type="date"
                      defaultValue={(() => {
                        const d = new Date();
                        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                      })()}
                      min={(() => { 
                        const d = new Date(); 
                        d.setMonth(d.getMonth() - 3); 
                        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                      })()}
                      max={(() => {
                        const d = new Date();
                        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                      })()}
                      className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border ${errors.plantingDate ? 'border-red-300 ring-2 ring-red-50' : ''} rounded-2xl pl-12 pr-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all`} 
                    />
                  </div>
                  {errors.plantingDate && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.plantingDate}</p>}
                </div>
              </div>

              {/* RIGHT COLUMN: IMAGE UPLOAD */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Tree Image</label>
                <div
                  onClick={() => document.getElementById('tree-image-input').click()}
                  className={`relative group cursor-pointer border-2 border-dashed ${errors.image ? 'border-red-300 bg-red-50' : (imagePreview ? 'border-emerald-500 bg-emerald-50' : (isDarkMode ? 'border-gray-700 bg-gray-900/40' : 'border-gray-200 bg-gray-50'))} rounded-3xl h-[280px] flex flex-col items-center justify-center transition-all overflow-hidden`}
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 bg-emerald-900/60 backdrop-blur-sm p-3 text-white text-xs font-bold text-center opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to change image
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={`w-16 h-16 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-sm flex items-center justify-center ${errors.image ? 'text-red-500' : 'text-emerald-500'} mb-3 group-hover:scale-110 transition-transform`}>
                        <Camera className="w-8 h-8" />
                      </div>
                      <p className={`${errors.image ? 'text-red-600' : 'text-gray-500'} font-bold text-sm`}>Upload Photo</p>
                      <p className="text-gray-400 text-[10px] mt-1 text-center px-4">Clear photo helps AI identifying the species</p>
                    </>
                  )}
                  <input
                    id="tree-image-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
                {errors.image && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.image}</p>}
              </div>
            </div>

            {/* LOCATION INFO */}
            <div className="space-y-3">
              {/* Detect My Location Button */}
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locationLoading}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20' : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'} border font-bold text-sm transition-all disabled:opacity-60`}
              >
                {locationLoading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <LocateFixed className="w-4 h-4" />}
                {locationLoading ? 'Detecting...' : 'Use My Location'}
              </button>

              {/* Verification Status Badge */}
              <div className="flex items-center gap-2 mb-2">
                {verifying ? (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100 animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" /> Verifying Location...
                  </div>
                ) : isVerified ? (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold border border-emerald-100">
                    <ShieldCheck className="w-3 h-3" /> Location Verified
                  </div>
                ) : (city || country) ? (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-[10px] font-bold border border-amber-100">
                    <AlertCircle className="w-3 h-3" /> Unverified Location
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* City with autocomplete */}
                <div className="space-y-2" ref={suggestionRef}>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    <input
                      name="city"
                      value={city}
                      onChange={(e) => handleCityChange(e.target.value)}
                      onFocus={() => citySuggestions.length > 0 && setShowSuggestions(true)}
                      onBlur={() => setTimeout(verifyLocation, 200)}
                      autoComplete="off"
                      className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border ${errors.city ? 'border-red-300 ring-2 ring-red-50' : ''} rounded-2xl pl-12 pr-10 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all`}
                      placeholder="e.g. Colombo"
                    />
                    {isVerified && !verifying && (
                      <Check className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    )}
                    {/* Autocomplete Suggestions Dropdown */}
                    {showSuggestions && (
                      <ul className={`absolute z-50 top-full mt-1 left-0 right-0 ${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-2xl' : 'bg-white border-emerald-100 shadow-xl'} border rounded-2xl overflow-hidden`}>
                        {citySuggestions.map((s, i) => (
                          <li
                            key={i}
                            onMouseDown={() => handleSelectSuggestion(s)}
                            className={`px-4 py-3 ${isDarkMode ? 'hover:bg-gray-700 text-gray-300 border-gray-700/50' : 'hover:bg-emerald-50 text-gray-700 border-gray-50'} cursor-pointer text-sm font-semibold border-b last:border-0 flex flex-col`}
                          >
                            <span className="font-bold">{s.city}</span>
                            <span className="text-xs text-gray-400 mt-0.5">{s.country}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {errors.city && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.city}</p>}
                </div>

                {/* Searchable Country Dropdown */}
                <div className="space-y-2" ref={countryRef}>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Country</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 w-5 h-5" />
                    <div 
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className={`w-full cursor-pointer ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white' : 'bg-gray-50 border-emerald-100 text-gray-800'} border ${errors.country ? 'border-red-300 ring-2 ring-red-50' : ''} rounded-2xl pl-12 pr-10 py-4 flex items-center justify-between transition-all`}
                    >
                      <span className={country ? (isDarkMode ? 'text-white font-semibold' : 'text-gray-800 font-semibold') : 'text-gray-400'}>
                        {country || 'Select Country'}
                      </span>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showCountryDropdown ? 'rotate-180' : ''}`} />
                    </div>

                    {showCountryDropdown && (
                      <div className={`absolute z-[60] top-full mt-2 left-0 right-0 ${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-2xl' : 'bg-white border-emerald-100 shadow-2xl'} border rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200`}>
                        <div className={`p-3 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                          <input 
                            autoFocus
                            placeholder="Search country..."
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:ring-emerald-500/20' : 'bg-gray-50 border-emerald-50 text-sm focus:ring-emerald-500/10'} border rounded-xl px-4 py-2 outline-none focus:ring-2`}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <ul className="max-h-[200px] overflow-y-auto custom-scrollbar">
                          {filteredCountries.length > 0 ? (
                            filteredCountries.map((c, i) => (
                              <li
                                key={i}
                                onClick={() => {
                                  setCountry(c);
                                  setShowCountryDropdown(false);
                                  setCountrySearch('');
                                  setIsVerified(false);
                                  setErrors(prev => ({ ...prev, country: null }));
                                  verifyLocation();
                                }}
                                className={`px-4 py-3 ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-emerald-50 text-gray-700'} cursor-pointer text-sm font-semibold flex items-center justify-between group transition-colors`}
                              >
                                {c}
                                {country === c && <Check className="w-4 h-4 text-emerald-500" />}
                              </li>
                            ))
                          ) : (
                            <li className="px-4 py-8 text-center text-gray-400 text-xs italic">
                              No countries found matching your search
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                  {errors.country && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.country}</p>}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Description (Max 500 characters)</label>
              <textarea
                name="description"
                rows="3"
                className={`w-full ${isDarkMode ? 'bg-gray-900/50 border-gray-700 text-white focus:bg-gray-900' : 'bg-gray-50 border-emerald-100 text-gray-800 focus:bg-white'} border ${errors.description ? 'border-red-300 ring-2 ring-red-50' : ''} rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none`} 
                placeholder="Share a story about your tree..." 
              />
              {errors.description && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.description}</p>}
            </div>

            <div className="pt-4 flex gap-4">
              <button
                type="button"
                onClick={() => onSwitchTab ? onSwitchTab('forest') : navigate(-1)}
                className={`flex-1 px-6 py-4 rounded-2xl border-2 ${isDarkMode ? 'border-gray-700 text-gray-500 hover:bg-gray-800 hover:text-gray-400' : 'border-emerald-50 text-gray-400 hover:bg-gray-50 hover:text-gray-600'} font-bold transition-all`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-[2] px-6 py-4 rounded-2xl bg-[#059669] text-white font-bold hover:bg-[#064e3b] shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 transition-all transform active:scale-95 disabled:opacity-70"
              >
                {loading ? 'Planting...' : (
                  <>
                    <Save className="w-5 h-5" />
                    Plant This Tree
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

  );
};

export default TreeAction;
