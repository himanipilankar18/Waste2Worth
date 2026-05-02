import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { donationAPI } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

const DonationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [donation, setDonation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await donationAPI.getDonationById(id!);
        setDonation(data);
      } catch (e: any) {
        setError(e.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this donation? This cannot be undone.')) return;
    try {
      await donationAPI.deleteDonation(id!);
      toast({
        title: "Success",
        description: "Donation deleted successfully",
      });
      navigate(-1);
    } catch (e: any) {
      toast({
        title: "Error",
        description: e.message || 'Failed to delete donation',
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto w-full max-w-5xl space-y-6">
          <Card className="bg-[#171A1C] border-[#262C35]">
            <CardContent className="p-0">
              <Skeleton className="w-full aspect-video max-h-[520px]" />
            </CardContent>
          </Card>
          <div className="bg-[#171A1C] border border-[#262C35] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (error) return <div className="container mx-auto max-w-4xl p-6 text-red-500">{error}</div>;
  if (!donation) return null;

  const mainImage = donation.allImageUrls?.[0]
    || donation.imageUrls?.[0]
    || (donation.photos?.[0] ? `${API_BASE_URL}${donation.photos[0]}` : undefined);

  const isOwner = user && donation.donor && (donation.donor._id === user.id || donation.donor.id === user.id);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            {mainImage ? (
              <img src={mainImage} alt={donation.title} className="w-full object-contain aspect-video max-h-[520px] bg-muted" />
            ) : (
              <div className="w-full aspect-video bg-muted" />
            )}
          </CardContent>
        </Card>

        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-semibold text-foreground">{donation.title}</h1>
            <Badge variant="outline" className="capitalize">{donation.category}</Badge>
          </div>
          <p className="text-muted-foreground">{donation.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-foreground/90">
            <div>
              <div><span className="font-medium">Quantity:</span> {donation.quantity}</div>
              <div><span className="font-medium">Donor:</span> {donation.donor?.name || 'Unknown'}</div>
              <div><span className="font-medium">Address:</span> {donation.location?.address || '—'}</div>
              {donation.pickupDescription ? (
                <div><span className="font-medium">Pickup Description:</span> {donation.pickupDescription}</div>
              ) : null}
            </div>
            <div>
              {donation.donorPhone && (
                <div><span className="font-medium">Donor Phone:</span> {donation.donorPhone}</div>
              )}
              {donation.ngoPhone && (
                <div><span className="font-medium">NGO Phone:</span> {donation.ngoPhone}</div>
              )}
            </div>
          </div>

          {isOwner && (
            <div className="pt-2">
              <Button variant="destructive" onClick={handleDelete}>Delete</Button>
            </div>
          )}
        </div>

        {donation.allImageUrls && donation.allImageUrls.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">All Images ({donation.allImageUrls.length})</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {donation.allImageUrls.map((url: string, index: number) => (
                <img 
                  key={url} 
                  src={url} 
                  alt={`${donation.title} - Image ${index + 1}`}
                  className="w-full aspect-video object-cover rounded-lg border border-border hover:scale-105 transition-transform cursor-pointer" 
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationDetails;

