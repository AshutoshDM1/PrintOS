'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  FileText,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  useCreateAddress,
  useDeleteAddress,
  useProfile,
  useUpdateProfile,
} from '@/hooks/useProfile';
import { Breadcrumb, Heading, PageHeader, Section } from '@/shared';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim() || 'U';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfilePage() {
  const { isAuthenticated, signOut } = useAuth();
  const { data: profile, isLoading, isError, error, refetch } = useProfile(isAuthenticated);
  const updateProfile = useUpdateProfile();
  const createAddress = useCreateAddress();
  const deleteAddress = useDeleteAddress();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Studio / Office');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPostalCode, setAddrPostalCode] = useState('');
  const [addrCountry, setAddrCountry] = useState('India');
  const [addrIsDefault, setAddrIsDefault] = useState(true);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setCompanyName(profile.companyName ?? '');
      setPhone(profile.phone ?? '');
    }
  }, [profile]);

  if (isLoading) {
    return (
      <Section height="page">
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-64 rounded-xl bg-muted" />
          <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
            <div className="h-72 rounded-3xl bg-muted" />
            <div className="h-72 rounded-3xl bg-muted" />
          </div>
        </div>
      </Section>
    );
  }

  if (isError || !profile) {
    return (
      <Section height="page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
          <Heading as="h1" className="text-2xl md:text-3xl tracking-tight">
            Unable to load profile
          </Heading>
          <p className="mt-3 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : 'Could not fetch your profile details.'}
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </Section>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    await updateProfile.mutateAsync({
      fullName: fullName.trim(),
      companyName: companyName.trim() || null,
      phone: phone.trim() || null,
    });
    setSavedNotice('Profile details updated.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await createAddress.mutateAsync({
      label: addrLabel.trim(),
      line1: addrLine1.trim(),
      line2: addrLine2.trim() || null,
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPostalCode.trim(),
      country: addrCountry.trim(),
      isDefault: addrIsDefault,
    });
    setAddrLine1('');
    setAddrLine2('');
    setAddrCity('');
    setAddrState('');
    setAddrPostalCode('');
    setShowAddressForm(false);
  };

  return (
    <Section height="page">
      <div className="space-y-8">
        <div>
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Profile' }]} />
          <PageHeader
            title="My Profile"
            description="Manage your contact details, studio or company info, and saved delivery addresses."
            badge={
              <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                {profile.stats.totalDrafts} {profile.stats.totalDrafts === 1 ? 'Draft' : 'Drafts'} ·{' '}
                {profile.stats.totalOrders} {profile.stats.totalOrders === 1 ? 'Order' : 'Orders'}
              </span>
            }
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr] items-start">
          {/* Left Column: Account Summary */}
          <div className="space-y-5">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-4">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="size-14 rounded-full object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white text-base font-medium">
                    {getInitials(profile.fullName, profile.email)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-heading text-lg font-medium text-foreground truncate">
                    {profile.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Member since</span>
                  <span className="font-medium text-foreground">
                    {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                {profile.companyName && (
                  <div className="flex items-center justify-between gap-2">
                    <span>Company</span>
                    <span className="font-medium text-foreground truncate">
                      {profile.companyName}
                    </span>
                  </div>
                )}
                {profile.phone && (
                  <div className="flex items-center justify-between gap-2">
                    <span>Phone</span>
                    <span className="font-medium text-foreground truncate">{profile.phone}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <Link
                  href="/orders"
                  className="rounded-2xl border border-border bg-background p-3 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FileText className="size-3.5" />
                    <span>Drafts</span>
                  </div>
                  <p className="mt-1 font-heading text-xl font-medium text-foreground">
                    {profile.stats.totalDrafts}
                  </p>
                </Link>
                <Link
                  href="/orders"
                  className="rounded-2xl border border-border bg-background p-3 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Package className="size-3.5" />
                    <span>Orders</span>
                  </div>
                  <p className="mt-1 font-heading text-xl font-medium text-foreground">
                    {profile.stats.totalOrders}
                  </p>
                </Link>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/orders"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-4 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
                >
                  <Package className="size-4" />
                  <span>View My Drafts &amp; Orders</span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-xs sm:text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
                >
                  <LogOut className="size-4" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Editable Details + Saved Addresses */}
          <div className="space-y-6">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div>
                <h2 className="font-heading text-lg font-medium text-foreground">
                  Account Details
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Keep your name, company, and phone number up to date for order confirmations and
                  delivery coordination.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="profile-email" className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-muted-foreground" />
                    <span>Email Address</span>
                  </Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={profile.email}
                    disabled
                    className="bg-muted/60 text-muted-foreground cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground">
                    Your sign-in email is managed by your authentication provider.
                  </p>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="profile-full-name" className="inline-flex items-center gap-1.5">
                    <User className="size-3.5 text-muted-foreground" />
                    <span>Full Name</span>
                  </Label>
                  <Input
                    id="profile-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setSavedNotice(null);
                    }}
                    placeholder="Your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-company" className="inline-flex items-center gap-1.5">
                    <Building2 className="size-3.5 text-muted-foreground" />
                    <span>Company / Studio Name</span>
                  </Label>
                  <Input
                    id="profile-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      setSavedNotice(null);
                    }}
                    placeholder="Optional"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-phone" className="inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 text-muted-foreground" />
                    <span>Phone Number</span>
                  </Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setSavedNotice(null);
                    }}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              {updateProfile.isError && (
                <p className="text-xs sm:text-sm text-destructive">
                  {updateProfile.error instanceof Error
                    ? updateProfile.error.message
                    : 'Could not save profile changes.'}
                </p>
              )}

              {savedNotice && (
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-3.5" />
                  <span>{savedNotice}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={updateProfile.isPending || !fullName.trim()}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-xs sm:text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {updateProfile.isPending && <Loader2 className="size-4 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>

            {/* Saved Delivery Addresses */}
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-medium text-foreground">
                    Saved Delivery Addresses
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                    Store your studio, office, or event delivery addresses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm((prev) => !prev)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>{showAddressForm ? 'Cancel' : 'Add Address'}</span>
                </button>
              </div>

              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="rounded-2xl border border-border bg-background p-5 space-y-4"
                >
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="addr-label">Label</Label>
                      <Input
                        id="addr-label"
                        required
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Home, Studio, Warehouse..."
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="addr-line1">Address Line 1</Label>
                      <Input
                        id="addr-line1"
                        required
                        value={addrLine1}
                        onChange={(e) => setAddrLine1(e.target.value)}
                        placeholder="Street address, building"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="addr-line2">Address Line 2 (Optional)</Label>
                      <Input
                        id="addr-line2"
                        value={addrLine2}
                        onChange={(e) => setAddrLine2(e.target.value)}
                        placeholder="Floor, suite, landmark"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="addr-city">City</Label>
                      <Input
                        id="addr-city"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="addr-state">State</Label>
                      <Input
                        id="addr-state"
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="addr-postal">Postal Code</Label>
                      <Input
                        id="addr-postal"
                        required
                        value={addrPostalCode}
                        onChange={(e) => setAddrPostalCode(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="addr-country">Country</Label>
                      <Input
                        id="addr-country"
                        required
                        value={addrCountry}
                        onChange={(e) => setAddrCountry(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="addr-default"
                      checked={addrIsDefault}
                      onCheckedChange={(checked) => setAddrIsDefault(Boolean(checked))}
                    />
                    <Label htmlFor="addr-default" className="text-xs font-normal cursor-pointer">
                      Set as default delivery address
                    </Label>
                  </div>

                  {createAddress.isError && (
                    <p className="text-xs text-destructive">
                      {createAddress.error instanceof Error
                        ? createAddress.error.message
                        : 'Could not save address.'}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={createAddress.isPending}
                      className="inline-flex h-9 items-center gap-2 rounded-full bg-neutral-950 px-5 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {createAddress.isPending && <Loader2 className="size-3.5 animate-spin" />}
                      <span>Save Address</span>
                    </button>
                  </div>
                </form>
              )}

              {profile.addresses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs sm:text-sm text-muted-foreground">
                  No saved addresses yet. Add one above for faster checkout.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {profile.addresses.map((address) => (
                    <div
                      key={address.id}
                      className="rounded-2xl border border-border bg-background p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                            <MapPin className="size-3.5 text-muted-foreground shrink-0" />
                            <span>{address.label}</span>
                          </span>
                          {address.isDefault && (
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {address.line1}
                          {address.line2 ? `, ${address.line2}` : ''}
                          <br />
                          {address.city}, {address.state} {address.postalCode}
                          <br />
                          {address.country}
                        </p>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => deleteAddress.mutate(address.id)}
                          disabled={deleteAddress.isPending}
                          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
