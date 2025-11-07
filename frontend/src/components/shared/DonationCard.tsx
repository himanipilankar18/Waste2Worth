import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Package, Calendar, User, AlertTriangle, CheckCircle2, HandHeart, MessageSquare, Flag, Truck } from "lucide-react";
import { useEffect, useState } from "react";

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

  const canPickup = status === "claimed";
  const canDeliver = status === "picked_up";

  // Resolve human-readable address if location looks like lat,lng
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  useEffect(() => {
    const addr = location?.trim?.() || "";
    const coordMatch = /^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/.test(addr);
    if (!coordMatch) {
      setResolvedAddress(addr || "Address unavailable");
      return;
    }
    const [latStr, lngStr] = addr.split(",");
    const lat = Number(latStr);
    const lon = Number(lngStr);
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
      headers: { Accept: "application/json" },
    })
      .then((r) => r.json())
      .then((data) => setResolvedAddress(data?.display_name || addr))
      .catch(() => setResolvedAddress(addr));
  }, [location]);

  const displayImage = donation.imageUrl || (donation.photos && donation.photos.length > 0 ? donation.photos[0] : undefined);

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger if clicking on buttons or interactive elements
    if ((e.target as HTMLElement).closest('button')) return;
    onOpen?.();
  };

  return (
    <Card
      onClick={onOpen ? handleCardClick : undefined}
      className={`shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-200 rounded-lg overflow-hidden border border-border bg-card ${onOpen ? 'cursor-pointer' : ''}`}
    >
      {/* Image */}
      {displayImage ? (
        <img src={displayImage} alt={title} className="w-full h-48 object-cover rounded-lg" />
      ) : (
        <div className="w-full h-48 bg-muted flex items-center justify-center text-muted-foreground text-sm rounded-lg">
          No Image Available
        </div>
      )}

      <CardHeader className="px-4 pt-4 pb-2">
        <div className="flex justify-between items-center">
          <div className="text-xl font-semibold text-foreground">{title}</div>
          <Badge variant="outline" className="capitalize">
            {category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="px-4 py-2 space-y-2 text-muted-foreground text-sm">
        <p>{description}</p>

        <div className="flex items-center gap-2 text-sm">
          <Package className="w-4 h-4 text-primary" /> {quantity} items
        </div>

        {expiryDate && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-primary" />
            Expires on {expiryDate.toLocaleDateString()}
          </div>
        )}

        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-primary" /> {resolvedAddress || location}
        </div>

        {donorName && (
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-primary" /> Donor: {donorName}
          </div>
        )}

        {claimedBy && (
          <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium">
            <CheckCircle2 className="w-4 h-4" /> Claimed by: {claimedBy}
          </div>
        )}
      </CardContent>

      <CardFooter className="px-4 pb-4 flex flex-col gap-2">
        <Badge
          variant={
            status === "available"
              ? "secondary"
              : status === "claimed"
              ? "default"
              : status === "picked_up"
              ? "default"
              : status === "delivered"
              ? "outline"
              : "secondary"
          }
          className="w-fit capitalize"
        >
          {status.replace("_", " ")}
        </Badge>

        {/* Claim flow */}
        {showClaimButton && (
          <>
            {isClaimed || status !== "available" ? (
              <Button variant="outline" disabled className="w-full">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {status === "available" ? "Already Claimed" : status.replace("_", " ")}
              </Button>
            ) : !isNgoVerified ? (
              <Button variant="outline" disabled className="w-full">
                <AlertTriangle className="w-4 h-4 mr-2" />
                Not Verified
              </Button>
            ) : (
              <Button
                onClick={() => onClaim?.(donation.id)}
                variant="trust"
                className="w-full shadow-trust hover:shadow-trust-hover"
              >
                <HandHeart className="w-4 h-4 mr-2" />
                Claim Donation
              </Button>
            )}
          </>
        )}

        {/* NEW: NGO logistics actions */}
        {showNGOActions && (
          <div className="flex flex-col gap-2">
            {/* Pickup / Delivery flow */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={!canPickup}
                onClick={() => onOpenPickupProof?.(donation.id)}
              >
                <Truck className="w-4 h-4 mr-2" />
                Confirm Pickup
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={!canDeliver}
                onClick={() => onOpenDeliveryProof?.(donation.id)}
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Mark Delivered
              </Button>
            </div>

            {/* Feedback / Report */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onGiveFeedback?.(donation.id)}
                className="flex-1"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Give Feedback
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onReport?.(donation.id)}
                className="flex-1"
              >
                <Flag className="w-4 h-4 mr-2" />
                Report
              </Button>
            </div>
          </div>
        )}

        {children}
      </CardFooter>
    </Card>
  );
};

export default DonationCard;
