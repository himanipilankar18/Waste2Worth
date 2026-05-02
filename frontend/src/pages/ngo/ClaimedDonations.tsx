import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DonationCard from "@/components/shared/DonationCard";
import FeedbackModal from "@/components/shared/FeedbackModal";
import ReportModal from "@/components/shared/ReportModal";
import RatingFeedbackModal from "@/components/shared/RatingFeedbackModal";
import { toast } from "@/components/ui/use-toast";
import { donationAPI, feedbackAPI, reportAPI, api } from "@/services/api";
import ModalUploadProof from "@/components/shared/ModalUploadProof";
import ModalUploadDeliveryWithRating from "@/components/shared/ModalUploadDeliveryWithRating";
import DonationDetailModal from "@/components/shared/DonationDetailModal";
import DonationCardSkeleton from "@/components/shared/DonationCardSkeleton";

const ClaimedDonations = () => {
  const { user } = useAuth();
  const [claimed, setClaimed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedDonationId, setSelectedDonationId] = useState<string>("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [pickupModalOpen, setPickupModalOpen] = useState(false);
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [activeDonationId, setActiveDonationId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<any>(null);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  const fetchClaimed = async () => {
    try {
      const res = await api.get("/api/donations/claimed");
      setClaimed(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaimed();
  }, []);

  const openPickupModal = (donationId: string) => {
    setActiveDonationId(donationId);
    setPickupModalOpen(true);
  };

  const openDeliveryModal = (donationId: string) => {
    setActiveDonationId(donationId);
    setDeliveryModalOpen(true);
  };

  const submitPickupProof = async (files: File[]) => {
    try {
      setUploading(true);
      await donationAPI.confirmPickup(activeDonationId, files);
      toast({ title: "Pickup confirmed", description: "Thanks for uploading proofs." });
      setPickupModalOpen(false);
      setActiveDonationId("");
      // Open rating modal after successful pickup
      setRatingModalOpen(true);
      fetchClaimed();
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to confirm pickup", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const submitDeliveryProof = async (files: File[], rating: number, feedback: string) => {
    try {
      setUploading(true);
      await donationAPI.confirmDelivery(activeDonationId, files, rating, feedback);
      toast({ title: "Delivery confirmed", description: "Great job completing the delivery!" });
      setDeliveryModalOpen(false);
      setActiveDonationId("");
      // Refresh immediately to sync with donor dashboard
      await fetchClaimed();
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to mark delivered", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // Handle feedback
  const handleGiveFeedback = (donationId: string) => {
    setSelectedDonationId(donationId);
    setFeedbackModalOpen(true);
  };

  const handleSubmitFeedback = async (message: string) => {
    try {
      setSubmittingFeedback(true);
      await feedbackAPI.create({ donationId: selectedDonationId, message });
      toast({
        title: "Success",
        description: "Feedback submitted successfully!",
      });
      setFeedbackModalOpen(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to submit feedback",
        variant: "destructive",
      });
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Handle report
  const handleReport = (donationId: string) => {
    setSelectedDonationId(donationId);
    setReportModalOpen(true);
  };

  const handleSubmitReport = async (reason: string) => {
    try {
      setSubmittingReport(true);
      const response = await reportAPI.create({ donationId: selectedDonationId, reason });

      if (response.donorFlagged) {
        toast({
          title: "Success",
          description: "Donor flagged - admin will review.",
        });
      } else {
        toast({
          title: "Success",
          description: "Report submitted successfully!",
        });
      }
      setReportModalOpen(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to submit report",
        variant: "destructive",
      });
    } finally {
      setSubmittingReport(false);
    }
  };

  // Helper function to format donation data for modal
  const formatDonationForModal = (donation: any) => {
    if (!donation) return null;
    
    // Get image URL - prioritize imageUrl, then photos array
    const imageUrl = donation.imageUrl || 
      (donation.allImageUrls && donation.allImageUrls.length > 0 ? donation.allImageUrls[0] : null) ||
      (donation.photos && donation.photos.length > 0 
        ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${donation.photos[0]}` 
        : null);

    // Get donor name - from populated donor object or donorName field
    const donorName = donation.donor?.name || donation.donorName || 'Unknown';
    
    // Get pickup address - from location object or direct address
    const pickupAddress = donation.location?.address || donation.location || donation.address || 'Pickup location not specified';
    
    // Get pickup notes
    const pickupNotes = donation.pickupDescription || donation.pickupNotes || '';

    return {
      id: donation._id || donation.id,
      title: donation.title || '',
      description: donation.description || '',
      category: donation.category || '',
      quantity: donation.quantity || 0,
      address: pickupAddress,
      pickupDescription: pickupNotes,
      donorName: donorName,
      claimedBy: donation.claimedBy?._id || donation.claimedBy || donation.claimedBy?._id,
      status: donation.status || 'available',
      imageUrl: imageUrl,
    };
  };

  const handleOpenDetail = (donation: any) => {
    setSelectedDonation(donation);
    setDetailModalOpen(true);
  };

  // Handle rating submission
  const handleSubmitRating = async (rating: number, comment: string) => {
    try {
      setSubmittingRating(true);
      await api.put(`/api/donations/${activeDonationId}/pickup`, { rating, comment });
      toast({
        title: "Success",
        description: "Rating submitted successfully!",
      });
      setRatingModalOpen(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || err.message || "Failed to submit rating",
        variant: "destructive",
      });
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111315]">
      <div className="container mx-auto px-6 py-8 mb-8">
        <h1 className="text-3xl font-medium mb-8 text-[#ECECEC]">My Claims</h1>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <DonationCardSkeleton key={index} />
            ))}
          </div>
        ) : claimed.length === 0 ? (
          <p className="text-center text-[#94A0AF]">
            You haven't claimed any donations yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {claimed.map((item) => {
              // Get image URL - prioritize imageUrl, then allImageUrls, then photos
              const imageUrl = item.imageUrl || 
                (item.allImageUrls && item.allImageUrls.length > 0 ? item.allImageUrls[0] : null) ||
                (item.photos && item.photos.length > 0 
                  ? (item.photos[0].startsWith('http') 
                      ? item.photos[0] 
                      : `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${item.photos[0]}`)
                  : undefined);

              return (
                <DonationCard
                  key={item._id}
                  donation={{
                    id: item._id,
                    title: item.title,
                    description: item.description,
                    category: item.category,
                    quantity: item.quantity,
                    expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
                    location: item.location?.address || item.location || "Pickup Available",
                    photos: imageUrl ? [imageUrl] : [],
                    imageUrl: imageUrl,
                    status: item.status,
                    donorName: item.donor?.name || item.donorName,
                    claimedBy: item.claimedBy?._id || item.claimedBy,
                  }}
                  showNGOActions={true}
                  onGiveFeedback={handleGiveFeedback}
                  onReport={handleReport}
                  onOpenPickupProof={openPickupModal}
                  onOpenDeliveryProof={openDeliveryModal}
                  onOpen={() => handleOpenDetail(item)}
                />
              );
            })}
          </div>
        )}

      {/* Modals */}
      <FeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        onSubmit={handleSubmitFeedback}
        loading={submittingFeedback}
      />

      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmit={handleSubmitReport}
        loading={submittingReport}
      />

      <ModalUploadProof
        isOpen={pickupModalOpen}
        title="Upload Pickup Proofs"
        loading={uploading}
        onClose={() => setPickupModalOpen(false)}
        onSubmit={submitPickupProof}
      />

      <ModalUploadDeliveryWithRating
        isOpen={deliveryModalOpen}
        loading={uploading}
        onClose={() => setDeliveryModalOpen(false)}
        onSubmit={submitDeliveryProof}
      />

      <DonationDetailModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        donation={formatDonationForModal(selectedDonation)}
        loggedInNgoId={user?.id}
        onFeedback={handleGiveFeedback}
        onReport={handleReport}
        onRefresh={fetchClaimed}
      />

      <RatingFeedbackModal
        open={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        onSubmit={handleSubmitRating}
        loading={submittingRating}
      />
      </div>
    </div>
  );
};

export default ClaimedDonations;
