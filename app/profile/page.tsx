'use client';

import { useState } from 'react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AuthGuard } from '@/components/auth-guard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { Mail, Phone, MapPin, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    // In a real app, this would update the user
    setIsEditing(false);
  };

  if (!user) return null;

  return (
    <AuthGuard>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-foreground mb-2">My Profile</h1>
            <p className="text-muted-foreground">
              Manage your account information and preferences
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <Card className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-foreground">
                    Personal Information
                  </h2>
                  <Button
                    variant={isEditing ? 'default' : 'outline'}
                    onClick={() => {
                      if (isEditing) handleSave();
                      setIsEditing(!isEditing);
                    }}
                  >
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </Button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        First Name
                      </label>
                      <Input
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Last Name
                      </label>
                      <Input
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email Address
                    </label>
                    <Input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number
                    </label>
                    <Input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      disabled={!isEditing}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Address
                    </label>
                    <Input
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="123 Main Street, City, State 12345"
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </Card>

              {/* Account Activity */}
              <Card className="p-8">
                <h2 className="text-lg font-semibold text-foreground mb-6">Account Activity</h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-border">
                    <div>
                      <p className="font-medium text-foreground">Account Created</p>
                      <p className="text-sm text-muted-foreground">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : 'Unknown'}
                      </p>
                    </div>
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Account Summary */}
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-6">Account Summary</h3>

                <div className="space-y-4">
                  <div className="pb-4 border-b border-border">
                    <p className="text-xs text-muted-foreground mb-1">Member Status</p>
                    <p className="font-semibold text-foreground">Active</p>
                  </div>

                  <div className="pb-4 border-b border-border">
                    <p className="text-xs text-muted-foreground mb-1">Full Name</p>
                    <p className="font-semibold text-foreground">
                      {user.firstName} {user.lastName}
                    </p>
                  </div>

                  <div className="pb-4 border-b border-border">
                    <p className="text-xs text-muted-foreground mb-1">Email</p>
                    <p className="font-semibold text-foreground text-sm">{user.email}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Member Since</p>
                    <p className="font-semibold text-foreground">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                          })
                        : 'Unknown'}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Security */}
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Security</h3>
                <Button variant="outline" className="w-full mb-3">
                  Change Password
                </Button>
                <Button variant="outline" className="w-full">
                  Two-Factor Authentication
                </Button>
              </Card>

              {/* Preferences */}
              <Card className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Preferences</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4" />
                    <span className="text-sm text-foreground">Email notifications</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4" />
                    <span className="text-sm text-foreground">Promotional emails</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4" />
                    <span className="text-sm text-foreground">SMS notifications</span>
                  </label>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </AuthGuard>
  );
}
