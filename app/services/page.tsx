"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, MapPin, Star, SlidersHorizontal, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

// ডেমো সার্ভিস ডাটা
const allServices = [
  {
    id: "1",
    name: "Premium Wedding Photography",
    category: "Photography",
    price: 1200,
    location: "Dhaka, Bangladesh",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop",
    rating: 4.9,
    vendorName: "Rose & Vine Events",
  },
  {
    id: "2",
    name: "Luxury Banquet Hall",
    category: "Venue",
    price: 5000,
    location: "Cox's Bazar",
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=1000&auto=format&fit=crop",
    rating: 4.8,
    vendorName: "Ocean Paradise",
  },
  {
    id: "3",
    name: "Full Floral Decoration",
    category: "Decoration",
    price: 800,
    location: "Sylhet",
    image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=1000&auto=format&fit=crop",
    rating: 4.7,
    vendorName: "Blossom Decor",
  },
  {
    id: "4",
    name: "Traditional Catering Service",
    category: "Catering",
    price: 1500,
    location: "Chittagong",
    image: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=1000&auto=format&fit=crop",
    rating: 4.6,
    vendorName: "Royal Feast",
  },
];

const categories = ["All", "Photography", "Venue", "Decoration", "Catering", "Makeup"];

export default function BrowseServicesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("default");

  // সার্চ, ফিল্টার এবং সর্টিং লজিক
  const filteredAndSortedServices = allServices
    .filter((service) => {
      const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            service.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = category === "All" || service.category === category;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOrder === "low-to-high") return a.price - b.price;
      if (sortOrder === "high-to-low") return b.price - a.price;
      return 0; // default
    });

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-semibold tracking-tight">Browse Services</h1>
        <p className="text-muted-foreground mt-2">Find the perfect vendors for your special day.</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 bg-muted/30 p-4 rounded-xl border">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search by service name or location..." 
            className="pl-10 bg-background"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <Select value={category} onValueChange={(val) => setCategory(val || "All")}>
          <SelectTrigger className="w-full md:w-45 bg-background">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort Order */}
        <Select value={sortOrder} onValueChange={(val) => setSortOrder(val || "default")}>
          <SelectTrigger className="w-full md:w-50 bg-background">
            <SlidersHorizontal className="mr-2 size-4" />
            <SelectValue placeholder="Sort by Price" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Default Sort</SelectItem>
            <SelectItem value="low-to-high">Price: Low to High</SelectItem>
            <SelectItem value="high-to-low">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Services Grid */}
      {filteredAndSortedServices.length === 0 ? (
        <div className="text-center py-20 border rounded-xl bg-muted/10">
          <Search className="mx-auto size-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No services found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAndSortedServices.map((service) => (
            <Card key={service.id} className="overflow-hidden group flex flex-col">
              {/* Image Area */}
              <div className="relative aspect-4/3 overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={service.image} 
                  alt={service.name}
                  className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                />
                <Badge className="absolute top-3 left-3 bg-background/80 text-foreground backdrop-blur-sm hover:bg-background/90">
                  {service.category}
                </Badge>
              </div>

              {/* Content Area */}
              <CardContent className="p-5 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-primary truncate max-w-[60%]">
                    {service.vendorName}
                  </span>
                  <div className="flex items-center text-sm font-medium">
                    <Star className="size-3.5 fill-yellow-400 text-yellow-400 mr-1" />
                    {service.rating}
                  </div>
                </div>
                
                <h3 className="font-semibold text-lg leading-tight mb-2 line-clamp-2">
                  {service.name}
                </h3>
                
                <div className="flex items-center text-sm text-muted-foreground mb-4">
                  <MapPin className="size-3.5 mr-1 shrink-0" />
                  <span className="truncate">{service.location}</span>
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between border-t">
                  <div>
                    <span className="text-xl font-bold">${service.price}</span>
                    <span className="text-xs text-muted-foreground ml-1">/ event</span>
                  </div>
                  <Link href={`/services/${service.id}`}>
                    <Button size="sm" variant="secondary" className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      Details <ArrowRight className="ml-1 size-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}