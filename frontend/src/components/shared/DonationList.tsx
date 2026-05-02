import { useEffect, useState } from "react";
import DonationCard from "./DonationCard";
import DonationCardSkeleton from "./DonationCardSkeleton";
import { donationAPI } from "@/services/api";
import DonationDetailModal from "./DonationDetailModal";

interface Donation {
  _id: string;
  title: string;
  description: string;
  category: "food" | "clothing" | "books" | "electronics" | "household";
  quantity: string;
  expiryDate?: string;
  location: { address: string; lat?: number; lng?: number };
  status: "available" | "claimed" | "picked_up" | "delivered";
  donor?: { name: string; email: string };
  isUrgent?: boolean;
  photos?: string[];
  imageUrls?: string[];
  allImageUrls?: string[];
}

const DonationList = () => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Donation | null>(null);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const data = await donationAPI.getAllDonations();
        setDonations(data);
      } catch (err) {
        console.error("Error fetching donations:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto px-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <DonationCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto px-6">
        {donations.map((donation) => (
          <DonationCard
            key={donation._id}
            donation={{
              id: donation._id,
              title: donation.title,
              description: donation.description,
              category: donation.category,
              quantity: String(donation.quantity),
              expiryDate: donation.expiryDate
                ? new Date(donation.expiryDate)
                : undefined,
              location: donation.location.address,
              imageUrl: donation.allImageUrls && donation.allImageUrls.length > 0
                ? donation.allImageUrls[0]
                : donation.imageUrls && donation.imageUrls.length > 0
                ? donation.imageUrls[0]
                : undefined,
              status: donation.status,
              donorName: donation.donor?.name,
              isUrgent: donation.isUrgent,
            }}
            onOpen={() => setSelected(donation)}
          />
        ))}
      </div>

      <DonationDetailModal
        open={!!selected}
        onClose={() => setSelected(null)}
        donation={selected ? {
          id: selected._id,
          title: selected.title,
          description: selected.description,
          category: selected.category,
          quantity: String(selected.quantity),
          address: selected.location.address,
          pickupDescription: (selected as any).pickupDescription,
          donorName: selected.donor?.name,
          claimedBy: undefined,
          status: selected.status,
          imageUrl: selected.allImageUrls?.[0] || selected.imageUrls?.[0],
        } : null}
        onClaim={(id) => console.log("Claim donation:", id)}
      />
    </>
  );
};

export default DonationList;
