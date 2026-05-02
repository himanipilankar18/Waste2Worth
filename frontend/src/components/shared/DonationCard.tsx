import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

interface DonationCardProps {
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    quantity: number;
    expiryDate?: Date;
    location: string;
    photos?: string[];
    imageUrl?: string;
    status: "available" | "claimed" | "picked_up" | "delivered" | string;
    donorName?: string;
    claimedBy?: string;
    isUrgent?: boolean;
  };
  children?: React.ReactNode;

  // Claim
  showClaimButton?: boolean;
  onClaim?: (id: string) => void;
  isNgoVerified?: boolean;
  isClaimed?: boolean;

  // NGO extra actions
  showNGOActions?: boolean;
  onGiveFeedback?: (donationId: string) => void;
  onReport?: (donationId: string) => void;

  // NEW: logistics actions
  onOpenPickupProof?: (donationId: string) => void;
  onOpenDeliveryProof?: (donationId: string) => void;
  onOpen?: () => void;
}

const DonationCard = ({
  donation,
  children,
  showClaimButton = false,
  onClaim,
  isNgoVerified = false,
  isClaimed = false,
  showNGOActions = false,
  onGiveFeedback,
  onReport,
  onOpenPickupProof,
  onOpenDeliveryProof,
  onOpen,
}: DonationCardProps) => {
  const {
    title,
    description,
    category,
    quantity,
    expiryDate,
    location,
    photos,
    status,
    donorName,
    claimedBy,
  } = donation;

  // Get image URL - prioritize imageUrl field
  const displayImage = donation.imageUrl || (donation.photos && donation.photos.length > 0 ? donation.photos[0] : undefined);
  const imageUrl = displayImage?.startsWith('http') ? displayImage : (displayImage ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${displayImage}` : undefined);
  
  const [imageLoading, setImageLoading] = useState(true);

  // Extract city from address
  const getCity = () => {
    const addr = location || '';
    if (!addr) return 'Location not specified';
    
    // If it's coordinates, return as is
    if (/^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/.test(addr)) {
      return 'Location on map';
    }
    
    // Try to extract city from address string
    const parts = addr.split(',');
    if (parts.length > 1) {
      // Usually city is second to last or last part
      return parts[parts.length - 2]?.trim() || parts[parts.length - 1]?.trim() || addr;
    }
    return addr;
  };

  // Check if donation is expiring soon
  const isExpiringSoon = () => {
    if (!expiryDate || status !== "available") return false;
    const isFoodOrMedicine = category === "food" || category === "medicine";
    if (!isFoodOrMedicine) return false;
    const expiry = new Date(expiryDate);
    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
    return expiry <= twoDaysFromNow && expiry > new Date();
  };

  // Status badge styling with new color scheme
  const getStatusBadge = () => {
    if (status === "available") {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs border border-[#8ECF8F]/40 bg-[#8ECF8F]/15 text-[#8ECF8F]">
          {status.replace("_", " ")}
        </span>
      );
    }
    if (status === "claimed") {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs border border-[#D4A44C]/40 bg-[#D4A44C]/15 text-[#D4A44C]">
          {status.replace("_", " ")}
        </span>
      );
    }
    if (status === "delivered" || status === "picked_up") {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs border border-[#4C9ED4]/40 bg-[#4C9ED4]/15 text-[#4C9ED4]">
          {status.replace("_", " ")}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-xs border border-[#8ECF8F]/40 bg-[#8ECF8F]/15 text-[#8ECF8F]">
        {status.replace("_", " ")}
      </span>
    );
  };

  return (
    <div className="bg-[#171A1C] border border-[#262C35] rounded-xl shadow-md hover:shadow-lg hover:translate-y-1 transition-all duration-200 flex flex-col overflow-hidden h-full">
      {/* Image thumbnail */}
      {imageUrl ? (
        <div className="w-full h-40 overflow-hidden rounded-t-xl relative">
          {imageLoading && (
            <Skeleton className="absolute inset-0 w-full h-full" />
          )}
          <img
            src={imageUrl}
            alt={title}
            className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
            onLoad={() => setImageLoading(false)}
            onError={() => setImageLoading(false)}
          />
        </div>
      ) : (
        <div className="w-full h-40 bg-[#111315] flex items-center justify-center rounded-t-xl">
          <span className="text-xs text-[#94A0AF]">No Image</span>
        </div>
      )}

      <div className="flex flex-col justify-between h-full p-3">
        {/* Title */}
        <h3 className="text-sm font-medium text-[#ECECEC] line-clamp-2 mb-2">{title}</h3>
        
        {/* Chips Row */}
        <div className="flex gap-2 flex-wrap mb-2">
          <span className="px-2 py-0.5 rounded-full text-xs bg-[#171A1C] border border-[#262C35] text-[#94A0AF] capitalize">
            {category}
          </span>
          {getStatusBadge()}
          {isExpiringSoon() && (
            <span className="px-2 py-0.5 rounded-full text-xs border border-red-500/40 bg-red-500/15 text-red-500 font-medium">
              Expiring Soon
            </span>
          )}
        </div>

        {/* City */}
        <p className="text-xs text-[#94A0AF] mb-3">{getCity()}</p>

        {/* Bottom section with button */}
        <div className="mt-auto">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onOpen?.();
            }}
            className="w-full bg-[#8ECF8F] hover:bg-[#9EDF9F] text-black py-2 rounded-xl text-sm font-medium transition"
          >
            View Details
          </Button>
          {children}
        </div>
      </div>
    </div>
  );
};

export default DonationCard;
