'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  imageUrl: string;
  type: string;
}

export default function PropertiesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [properties] = useState<Property[]>([
    {
      id: '1',
      title: 'Modern Apartment in Gulshan',
      price: 85000000, // 85 Lakh BDT
      location: 'Gulshan-2, Dhaka',
      bedrooms: 3,
      bathrooms: 3,
      area: 2200,
      type: 'Apartment',
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
    },
    {
      id: '2',
      title: 'Luxury Villa in Banani',
      price: 150000000, // 1.5 Crore BDT
      location: 'Banani, Dhaka',
      bedrooms: 5,
      bathrooms: 4,
      area: 4500,
      type: 'Villa',
      imageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1471&q=80'
    },
    {
      id: '3',
      title: 'Studio Apartment in Uttara',
      price: 35000000, // 35 Lakh BDT
      location: 'Uttara Sector-11, Dhaka',
      bedrooms: 1,
      bathrooms: 1,
      area: 850,
      type: 'Studio',
      imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
    },
    {
      id: '4',
      title: 'Family Apartment in Bashundhara',
      price: 65000000, // 65 Lakh BDT
      location: 'Bashundhara R/A, Dhaka',
      bedrooms: 4,
      bathrooms: 3,
      area: 2800,
      type: 'Apartment',
      imageUrl: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80'
    }
  ]);

  const formatPrice = (price: number) => {
    if (price >= 10000000) { // 1 Crore
      return `৳${(price / 10000000).toFixed(2)} Crore`;
    } else {
      return `৳${(price / 100000).toFixed(2)} Lakh`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Search properties in Bangladesh..."
              className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div key={property.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative h-48 bg-gray-200">
                <Image
                  src={property.imageUrl}
                  alt={property.title}
                  fill
                  className="object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://placehold.co/600x400/e2e8f0/64748b?text=Property+Image';
                  }}
                />
                <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-sm">
                  {property.type}
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-900">{property.title}</h3>
                <p className="text-2xl font-bold text-blue-600 mt-2">
                  {formatPrice(property.price)}
                </p>
                <p className="text-gray-600 mt-1">{property.location}</p>
                <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                  <span>{property.bedrooms} beds</span>
                  <span>{property.bathrooms} baths</span>
                  <span>{property.area} sqft</span>
                </div>
                <button className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 