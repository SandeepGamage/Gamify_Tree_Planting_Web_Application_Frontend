import React, { useState } from 'react';
import { Sprout, MapPin, Search, Upload } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';

const PlantTree = () => {
  const [formData, setFormData] = useState({
    treeName: '',
    species: '',
    lat: '',
    lng: '',
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Mock API call or real one later
    console.log('Submitting:', formData, image);
    setTimeout(() => {
        setLoading(false);
        alert('Tree planting request submitted successfully!');
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Sprout className="text-emerald-500 w-8 h-8" />
          Plant a New Tree
        </h1>
        <p className="text-gray-500 mt-2">Fill in the details to register your newly planted tree.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Tree Name"
                  name="treeName"
                  placeholder="e.g. My Oak Tree"
                  value={formData.treeName}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Species"
                  name="species"
                  placeholder="e.g. Quercus robur"
                  value={formData.species}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-medium text-gray-600 block">Location Coordinates</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      name="lat"
                      placeholder="Latitude"
                      className="pl-10"
                      type="number"
                      step="any"
                      value={formData.lat}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      name="lng"
                      placeholder="Longitude"
                      className="pl-10"
                      type="number"
                      step="any"
                      value={formData.lng}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600 block">Tree Image</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 transition-colors hover:border-emerald-200 hover:bg-emerald-50/10 flex flex-col items-center justify-center gap-3 text-center cursor-pointer relative group">
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleImageChange}
                    accept="image/*"
                  />
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <Upload w={24} h={24} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">{image ? image.name : 'Click or drag photo here'}</p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG, or JPEG (Max 5MB)</p>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
                {loading ? 'Submitting...' : 'Plant This Tree'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-emerald-50/30 border-emerald-100">
            <h3 className="font-semibold text-emerald-900 flex items-center gap-2">
              <Search className="w-4 h-4" />
              Quick Tips
            </h3>
            <ul className="text-sm text-emerald-800 space-y-3 mt-4">
              <li className="flex gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                Ensure your coordinates are accurate.
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                Take a clear photo of the tree.
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-500 font-bold">•</span>
                Wait for admin approval to earn points.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PlantTree;
