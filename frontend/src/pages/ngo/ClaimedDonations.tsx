import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import DonationCard from "@/components/shared/DonationCard";
import FeedbackModal from "@/components/shared/FeedbackModal";
import ReportModal from "@/components/shared/ReportModal";
import RatingFeedbackModal from "@/components/shared/RatingFeedbackModal";
import { toast } from "@/components/ui/use-toast";
import { donationAPI, feedbackAPI, reportAPI } from "@/services/api";
import ModalUploadProof from "@/components/shared/ModalUploadProof";
import DonationDetailModal from "@/components/shared/DonationDetailModal";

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
      const res = await fetch("/api/donations/claimed", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch claimed donations");
      const data = await res.json();
      setClaimed(data);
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

  const submitDeliveryProof = async (files: File[]) => {
    try {
      setUploading(true);
      await donationAPI.confirmDelivery(activeDonationId, files);
      toast({ title: "Delivery confirmed", description: "Great job completing the delivery!" });
      setDeliveryModalOpen(false);
      setActiveDonationId("");
      fetchClaimed();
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

  const handleOpenDetail = (donation: any) => {
    setSelectedDonation(donation);
    setDetailModalOpen(true);
  };

  // Handle rating submission
  const handleSubmitRating = async (rating: number, comment: string) => {
    try {
      setSubmittingRating(true);
      await fetch(`/api/donations/${activeDonationId}/pickup`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ rating, comment }),
      });
      toast({
        title: "Success",
        description: "Rating submitted successfully!",
      });
      setRatingModalOpen(false);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to submit rating",
        variant: "destructive",
      });
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) return <p className="text-center mt-8">Loading claimed donations...</p>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Claimed Donations</h1>

      {claimed.length === 0 ? (
        <p className="text-center text-muted-foreground">
          You haven’t claimed any donations yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {claimed.map((item) => {
            const photoUrl =
              item.photos && item.photos.length > 0
                ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${item.photos[0]}`
                : '/placeholder.png';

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
                  location: item.location?.address || "Pickup Available",
                  photos: [photoUrl],
                  status: item.status,
                  donorName: item.donor?.name || item.donorName,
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

      <ModalUploadProof
        isOpen={deliveryModalOpen}
        title="Upload Delivery Proofs"
        loading={uploading}
        onClose={() => setDeliveryModalOpen(false)}
        onSubmit={submitDeliveryProof}
      />

      <DonationDetailModal
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        donation={selectedDonation}
      />

      <RatingFeedbackModal
        open={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        onSubmit={handleSubmitRating}
        loading={submittingRating}
      />
    </div>
  );
};

export default ClaimedDonations;
