import React, { useState, useEffect } from 'react';
import { LayoutGrid, List, Search, Plus } from 'lucide-react';
import TreeCard from '../../components/tree/TreeCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const TreeCollection = () => {
  const [trees, setTrees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Mock data based on the Backend model
  const mockTrees = [
    {
      _id: '1',
      treeName: 'Ancient Oak',
      species: 'Quercus robur',
      status: 'Approved',
      plantingDate: '2023-10-15',
      location: { lat: 34.0522, lng: -118.2437 },
      imageUrl: 'https://images.unsplash.com/photo-1544130335-1df4deadffbf?auto=format&fit=crop&q=80&w=1000',
    },
    {
      _id: '2',
      treeName: 'Young Pine',
      species: 'Pinus sylvestris',
      status: 'Pending',
      plantingDate: '2024-01-20',
      location: { lat: 40.7128, lng: -74.0060 },
    },
    {
        _id: '3',
        treeName: 'Maple Dream',
        species: 'Acer saccharum',
        status: 'Alive',
        plantingDate: '2023-05-12',
        location: { lat: 45.4215, lng: -75.6972 },
        imageUrl: 'https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?auto=format&fit=crop&q=80&w=1000',
      },
  ];

  useEffect(() => {
    // Fetch from backend later
    setTimeout(() => {
      setTrees(mockTrees);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredTrees = trees.filter(tree => 
    tree.treeName.toLowerCase().includes(search.toLowerCase()) ||
    tree.species.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Tree Collection</h1>
          <p className="text-gray-500 mt-1">Track and manage all the trees you've planted.</p>
        </div>
        <Button variant="primary" className="h-11">
          <Plus className="w-5 h-5" />
          Plant New Tree
        </Button>
      </div>

      <Card className="mb-8 p-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search by name or species..."
              className="pl-10 h-11"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <button className="p-2 rounded-md bg-white shadow-sm text-emerald-600">
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-md text-gray-500 hover:bg-white/50">
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-[400px] bg-gray-100 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : filteredTrees.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTrees.map(tree => (
            <TreeCard key={tree._id} tree={tree} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <p className="text-gray-500 italic">No trees found matching your search.</p>
        </div>
      )}
    </div>
  );
};

// Helper for Card import since it's used here but path might be tricky for direct copy
import Card from '../../components/ui/Card';

export default TreeCollection;
