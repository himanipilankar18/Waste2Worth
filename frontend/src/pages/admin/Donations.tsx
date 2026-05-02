import { useEffect, useState } from "react";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import DonationCard from "@/components/shared/DonationCard";
import DonationCardSkeleton from "@/components/shared/DonationCardSkeleton";
import { Package } from "lucide-react";

const Donations = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState<any | null>(null);

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getAllDonations();
      setDonations(data);
    } catch (err: any) {
      console.error("Error fetching donations:", err);
      toast({
        title: "Error",
        description: "Could not load donations",
        variant: "destructive",
      });
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

  return (
    <div className="container mx-auto px-6 py-8 mb-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2 font-heading">
          All Donations
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          View and manage all platform donations
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto px-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <DonationCardSkeleton key={index} />
          ))}
        </div>
      ) : donations.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground font-body">
            No donations found on the platform.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto px-6">
          {donations.map((donation) => {
            const photoUrl =
              donation.photos && donation.photos.length > 0
                ? `${API_BASE_URL}${donation.photos[0]}`
                : "/placeholder.png";

            return (
              <DonationCard
                key={donation._id || donation.id}
                donation={{
                  id: donation._id || donation.id,
                  title: donation.title,
                  description: donation.description,
                  category: donation.category,
                  quantity: donation.quantity,
                  expiryDate: donation.expiryDate ? new Date(donation.expiryDate) : undefined,
                  location: donation.location?.address || "Pickup Available",
                  photos: [photoUrl],
                  status: donation.status,
                  donorName: donation.donor?.name || donation.donorName,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedDonation && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedDonation(null)}
        >
          <div className="bg-card p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-auto">
            <h3 className="text-2xl font-semibold font-heading mb-4">
              {selectedDonation.title}
            </h3>
            <p className="text-muted-foreground mb-4 font-body">
              {selectedDonation.description}
            </p>
            <div className="space-y-2 text-sm text-muted-foreground font-body">
              <p><strong className="text-foreground">Category:</strong> {selectedDonation.category}</p>
              <p><strong className="text-foreground">Quantity:</strong> {selectedDonation.quantity}</p>
              <p><strong className="text-foreground">Status:</strong> {selectedDonation.status}</p>
              <p><strong className="text-foreground">Donor:</strong> {selectedDonation.donorName}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Donations;



