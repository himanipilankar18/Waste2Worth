import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, MapPin, Package, User, Upload, MessageSquare, Flag, Image as ImageIcon, Loader2, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { donationAPI, authAPI } from '@/services/api';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ModalUploadProof from '@/components/shared/ModalUploadProof';
import RatingFeedbackModal from '@/components/shared/RatingFeedbackModal';
import ModalUploadDeliveryWithRating from '@/components/shared/ModalUploadDeliveryWithRating';

interface DonationDetailModalProps {
  open: boolean;
  onClose: () => void;
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    quantity: number | string;
    address: string;
    pickupDescription?: string;
    donorName?: string;
    claimedBy?: string | { _id?: string; name?: string; organizationName?: string };
    status: string;
    imageUrl?: string;
  } | null;
  loggedInNgoId?: string;
  onClaim?: (id: string) => void;
  onFeedback?: (id: string) => void;
  onReport?: (id: string) => void;
  onRefresh?: () => void;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
}

const DonationDetailModal = ({ 
  open, 
  onClose, 
  donation, 
  loggedInNgoId,
  onClaim, 
  onFeedback,
  onReport,
  onRefresh,
  showDelete = false, 
  onDelete 
}: DonationDetailModalProps) => {
  const [displayAddress, setDisplayAddress] = useState<string>(donation?.address || '—');
  const [pickupNotes, setPickupNotes] = useState('');
  const [showPickupInput, setShowPickupInput] = useState(false);
  const [proofImage, setProofImage] = useState<File | null>(null);
  const [showProofUpload, setShowProofUpload] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [pickupModalOpen, setPickupModalOpen] = useState(false);
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [donationDetails, setDonationDetails] = useState<any>(null);
  const [currentProofIndex, setCurrentProofIndex] = useState(0);
  const [proofType, setProofType] = useState<'pickup' | 'delivery'>('pickup');

  useEffect(() => {
    if (!donation) return;
    const addr = (donation.address || '').trim();
    const isCoords = /^\s*-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*$/.test(addr);
    if (!isCoords) {
      setDisplayAddress(addr || '—');
      return;
    }
    const [latStr, lngStr] = addr.split(',');
    const lat = Number(latStr);
    const lon = Number(lngStr);
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) => r.json())
      .then((data) => setDisplayAddress(data?.display_name || addr))
      .catch(() => setDisplayAddress(addr));
  }, [donation]);

  useEffect(() => {
    if (!open) {
      setShowPickupInput(false);
      setShowProofUpload(false);
      setPickupNotes('');
      setProofImage(null);
      setImageLoading(true);
      setDonationDetails(null);
      setCurrentProofIndex(0);
    } else if (open && donation) {
      setImageLoading(true);
      // Fetch full donation details including proofs
      fetchDonationDetails();
    }
  }, [open, donation]);

  const fetchDonationDetails = async () => {
    if (!donation?.id) return;
    try {
      const data = await donationAPI.getDonationById(donation.id);
      setDonationDetails(data);
    } catch (err) {
      console.error('Error fetching donation details:', err);
    }
  };

  if (!open || !donation) return null;

  const canClaim = donation.status === 'available' && !!onClaim;
  const claimedById = typeof donation.claimedBy === 'string' ? donation.claimedBy : (donation.claimedBy as any)?._id;
  const canUploadPickupProof = donation.status === 'claimed' && claimedById === loggedInNgoId;
  const canUploadDeliveryProof = donation.status === 'picked_up' && claimedById === loggedInNgoId;
  const canRateDonor = donation.status === 'delivered' && claimedById === loggedInNgoId;
  
  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';
  const pickupProofs = donationDetails?.pickupProofs || [];
  const deliveryProofs = donationDetails?.deliveryProofs || [];
  const allProofs = proofType === 'pickup' ? pickupProofs : deliveryProofs;
  const proofUrls = allProofs.map((p: string) => p.startsWith('http') ? p : `${API_BASE_URL}${p}`);
  
  // Ensure we have the full image URL
  const getFullImageUrl = () => {
    if (!donation?.imageUrl) return null;
    if (donation.imageUrl.startsWith('http')) return donation.imageUrl;
    return `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${donation.imageUrl}`;
  };

  const handlePickupProofUpload = async (files: File[]) => {
    try {
      setUploading(true);
      await donationAPI.confirmPickup(donation.id, files);
      toast({
        title: "Success",
        description: "Pickup proof uploaded successfully!",
      });
      setPickupModalOpen(false);
      await fetchDonationDetails();
      onRefresh?.();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to upload pickup proof",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeliveryProofUpload = async (files: File[], rating: number, feedback: string) => {
    try {
      setUploading(true);
      await donationAPI.confirmDelivery(donation.id, files, rating, feedback);
      toast({
        title: "Success",
        description: "Delivery confirmed and rating submitted successfully!",
      });
      setDeliveryModalOpen(false);
      await fetchDonationDetails();
      onRefresh?.();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to confirm delivery",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRatingSubmit = async (rating: number, comment: string) => {
    try {
      setLoading(true);
      await donationAPI.submitPickupRating(donation.id, rating, comment);
      toast({
        title: "Success",
        description: "Rating submitted successfully!",
      });
      setRatingModalOpen(false);
      await fetchDonationDetails();
      onRefresh?.();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to submit rating",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Status badge styling with new color scheme
  const getStatusBadge = () => {
    if (donation.status === "available") {
      return <span className="px-2 py-0.5 rounded-full text-xs border border-[#8ECF8F]/40 bg-[#8ECF8F]/15 text-[#8ECF8F]">Available</span>;
    }
    if (donation.status === "claimed") {
      return <span className="px-2 py-0.5 rounded-full text-xs border border-[#D4A44C]/40 bg-[#D4A44C]/15 text-[#D4A44C]">Claimed</span>;
    }
    if (donation.status === "picked_up") {
      return <span className="px-2 py-0.5 rounded-full text-xs border border-[#4C9ED4]/40 bg-[#4C9ED4]/15 text-[#4C9ED4]">Picked Up</span>;
    }
    if (donation.status === "delivered") {
      return <span className="px-2 py-0.5 rounded-full text-xs border border-[#4C9ED4]/40 bg-[#4C9ED4]/15 text-[#4C9ED4]">Delivered</span>;
    }
    return null;
  };

  // Get full image URL
  const fullImageUrl = getFullImageUrl();

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-5xl w-[95vw] p-0 overflow-hidden rounded-xl bg-[#111315] border border-[#262C35] shadow-lg">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#171A1C] hover:bg-[#1E2329] border border-[#262C35] text-[#ECECEC] transition-all duration-150"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Left side - Image full width */}
          <div className="bg-[#171A1C] flex flex-col">
            <div className="flex items-center justify-center min-h-[500px] bg-[#111315] relative">
              {imageLoading && fullImageUrl && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-[#8ECF8F] animate-spin" />
                </div>
              )}
              {fullImageUrl ? (
                <>
                  <img
                    src={fullImageUrl}
                    alt={donation.title}
                    className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
                    onLoad={() => setImageLoading(false)}
                    onError={() => setImageLoading(false)}
                  />
                  {imageLoading && (
                    <Skeleton className="absolute inset-0 w-full h-full" />
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-[#94A0AF]">
                  <ImageIcon className="w-20 h-20 mb-3 opacity-50" />
                  <p className="text-sm">No Image Available</p>
                </div>
              )}
            </div>
          </div>

          {/* Right side - Details */}
          <div className="bg-[#171A1C] p-6 max-h-[600px] overflow-y-auto flex flex-col">
            <div className="space-y-4 flex-1">
              <h2 className="text-2xl font-medium text-[#ECECEC] mb-2">{donation.title}</h2>
              
              <div className="flex gap-2 flex-wrap mb-4">
                <Badge className="px-2 py-0.5 rounded-full text-xs bg-[#171A1C] border border-[#262C35] text-[#94A0AF] capitalize">
                  {donation.category}
                </Badge>
                {getStatusBadge()}
              </div>

              <div className="space-y-1">
                <label className="text-sm text-[#94A0AF]">Quantity</label>
                <p className="text-base text-[#ECECEC] font-medium">{donation.quantity} items</p>
              </div>

              <div className="space-y-1">
                <label className="text-sm text-[#94A0AF]">Donor Name</label>
                <p className="text-base text-[#ECECEC] font-medium">{donation.donorName || 'Unknown'}</p>
              </div>

              <div className="space-y-1">
                <label className="text-sm text-[#94A0AF]">Pickup Address</label>
                <p className="text-base text-[#ECECEC] font-medium">{displayAddress}</p>
              </div>

              {donation.description && (
                <div className="space-y-1">
                  <label className="text-sm text-[#94A0AF]">Description</label>
                  <p className="text-base text-[#ECECEC] font-medium">{donation.description}</p>
                </div>
              )}

              {donation.pickupDescription && donation.pickupDescription.trim() && (
                <div className="space-y-1">
                  <label className="text-sm text-[#94A0AF]">Pickup Notes</label>
                  <p className="text-base text-[#ECECEC] font-medium">{donation.pickupDescription}</p>
                </div>
              )}
              
              {(!donation.description || !donation.description.trim()) && (
                <div className="space-y-1">
                  <label className="text-sm text-[#94A0AF]">Description</label>
                  <p className="text-base text-[#ECECEC] font-medium italic text-[#94A0AF]">No description provided</p>
                </div>
              )}

              {/* Proof Gallery - Show for delivered status or if proofs exist */}
              {((donation.status === 'delivered' || donation.status === 'picked_up') && (pickupProofs.length > 0 || deliveryProofs.length > 0)) && (
                <div className="space-y-4 pt-4 border-t border-[#262C35]">
                  <div className="flex gap-2 mb-2">
                    <Button
                      variant={proofType === 'pickup' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        setProofType('pickup');
                        setCurrentProofIndex(0);
                      }}
                      className={proofType === 'pickup' ? 'bg-[#8ECF8F] text-black' : ''}
                    >
                      Pickup Proofs ({pickupProofs.length})
                    </Button>
                    <Button
                      variant={proofType === 'delivery' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        setProofType('delivery');
                        setCurrentProofIndex(0);
                      }}
                      className={proofType === 'delivery' ? 'bg-[#8ECF8F] text-black' : ''}
                    >
                      Delivery Proofs ({deliveryProofs.length})
                    </Button>
                  </div>
                  {proofUrls.length > 0 && (
                    <div className="relative">
                      <img
                        src={proofUrls[currentProofIndex]}
                        alt={`${proofType} proof ${currentProofIndex + 1}`}
                        className="w-full h-64 object-contain rounded-lg bg-[#111315] border border-[#262C35]"
                      />
                      {proofUrls.length > 1 && (
                        <>
                          <Button
                            variant="outline"
                            size="icon"
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-[#171A1C] border-[#262C35]"
                            onClick={() => setCurrentProofIndex((prev) => (prev > 0 ? prev - 1 : proofUrls.length - 1))}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#171A1C] border-[#262C35]"
                            onClick={() => setCurrentProofIndex((prev) => (prev < proofUrls.length - 1 ? prev + 1 : 0))}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-[#171A1C]/80 px-2 py-1 rounded text-xs text-[#ECECEC]">
                            {currentProofIndex + 1} / {proofUrls.length}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* NGO Info, Rating & Feedback Display for Donors */}
              {!loggedInNgoId && donationDetails && (
                <div className="space-y-4 pt-4 border-t border-[#262C35]">
                  {/* NGO Name */}
                  {donationDetails.claimedBy && (
                    <div className="space-y-1">
                      <label className="text-sm text-[#94A0AF]">Claimed by NGO</label>
                      <p className="text-base text-[#ECECEC] font-medium">
                        {donationDetails.claimedBy?.name || donationDetails.claimedBy?.organizationName || "NGO"}
                      </p>
                    </div>
                  )}

                  {/* Rating from NGO */}
                  {donationDetails.ngoRating ? (
                    <div className="space-y-2">
                      <label className="text-sm text-[#94A0AF]">Rating from NGO</label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <= donationDetails.ngoRating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-sm font-medium text-[#ECECEC]">
                          {donationDetails.ngoRating.toFixed(1)} / 5.0
                        </span>
                      </div>
                      {donationDetails.ngoFeedback && (
                        <p className="text-sm text-[#94A0AF] mt-2 italic">
                          "{donationDetails.ngoFeedback}"
                        </p>
                      )}
                    </div>
                  ) : donationDetails.status === "delivered" ? (
                    <div className="space-y-2">
                      <label className="text-sm text-[#94A0AF]">Rating from NGO</label>
                      <p className="text-sm text-[#94A0AF] italic">
                        Awaiting feedback from NGO
                      </p>
                    </div>
                  ) : null}

                  {/* Feedback from NGO (if separate from rating feedback) */}
                  {donationDetails.status === "claimed" || donationDetails.status === "picked_up" || donationDetails.status === "delivered" ? (
                    <div className="space-y-2">
                      <label className="text-sm text-[#94A0AF]">NGO Feedback</label>
                      <p className="text-sm text-[#94A0AF] italic">
                        {donationDetails.ngoFeedback || "No feedback provided yet"}
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Action Bar - Bottom */}
            <div className="mt-6 pt-4 border-t border-[#262C35] space-y-3">
              {/* Row 1: Feedback + Report */}
              {loggedInNgoId && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => onFeedback?.(donation.id)}
                    className="flex-1 px-4 py-2 text-sm rounded-lg border border-[#262C35] text-[#94A0AF] hover:bg-[#1E2329] transition"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Feedback to Donor
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onReport?.(donation.id)}
                    className="flex-1 px-4 py-2 text-sm rounded-lg border border-[#262C35] text-[#94A0AF] hover:bg-[#1E2329] transition"
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Report to Admin
                  </Button>
                </div>
              )}

              {/* Row 2: State-based Action Button */}
              {canClaim && (
                <Button
                  onClick={() => onClaim?.(donation.id)}
                  className="w-full px-6 py-3 text-sm bg-[#8ECF8F] hover:bg-[#9EDF9F] text-black rounded-lg transition font-medium"
                >
                  Claim Donation
                </Button>
              )}

              {canUploadPickupProof && (
                <Button
                  onClick={() => setPickupModalOpen(true)}
                  className="w-full px-6 py-3 text-sm bg-[#8ECF8F] hover:bg-[#9EDF9F] text-black rounded-lg transition font-medium"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Pickup Proof
                </Button>
              )}

              {canUploadDeliveryProof && (
                <Button
                  onClick={() => setDeliveryModalOpen(true)}
                  className="w-full px-6 py-3 text-sm bg-[#D4A44C] hover:bg-[#E4B45C] text-black rounded-lg transition font-medium"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Delivery Proof
                </Button>
              )}

              {canRateDonor && (
                <Button
                  onClick={() => setRatingModalOpen(true)}
                  className="w-full px-6 py-3 text-sm bg-[#4C9ED4] hover:bg-[#5CAED4] text-white rounded-lg transition font-medium"
                >
                  <Star className="w-4 h-4 mr-2" />
                  Rate Donor
                </Button>
              )}

              {showDelete && (
                <Button
                  variant="destructive"
                  onClick={() => onDelete?.(donation.id)}
                  className="w-full px-6 py-3 text-sm rounded-lg"
                >
                  Delete
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>

      {/* Modals */}
      <ModalUploadProof
        isOpen={pickupModalOpen}
        title="Upload Pickup Proofs"
        loading={uploading}
        onClose={() => setPickupModalOpen(false)}
        onSubmit={handlePickupProofUpload}
      />

      <ModalUploadDeliveryWithRating
        isOpen={deliveryModalOpen}
        loading={uploading}
        onClose={() => setDeliveryModalOpen(false)}
        onSubmit={handleDeliveryProofUpload}
      />

      <RatingFeedbackModal
        open={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        onSubmit={handleRatingSubmit}
        loading={loading}
      />
    </Dialog>
  );
};

export default DonationDetailModal;


