import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import DonationCard from "@/components/shared/DonationCard";
import FeedbackModal from "@/components/shared/FeedbackModal";
import ReportModal from "@/components/shared/ReportModal";
import { toast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Search, AlertTriangle } from "lucide-react";
import { donationAPI, claimAPI, ngoAPI, feedbackAPI, reportAPI } from "@/services/api";
import ModalUploadProof from "@/components/shared/ModalUploadProof";


const NGODashboard = () => {
  const { user } = useAuth();
  const [donations, setDonations] = useState<any[]>([]);
  const [ngoProfile, setNgoProfile] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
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
      fetchDonations();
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
      fetchDonations();
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to mark delivered", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };
  
  // Fetch NGO profile for verification status
  const fetchNgoProfile = async () => {
    try {
      const data = await ngoAPI.getProfile();
      setNgoProfile(data);
    } catch (err) {
      console.error("Error fetching NGO profile:", err);
      // Not critical - continue without profile data
    }
  };

  // Fetch all donations
  const fetchDonations = async () => {
    try {
      setLoading(true);
      const data = await donationAPI.getAllDonations();
      setDonations(data);
    } catch (err) {
      console.error("Error fetching donations:", err);
      toast({ title: "Error", description: "Could not load donations" });
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNgoProfile();
    fetchDonations();
  }, []);

  // Filter donations
  const filteredDonations = donations.filter((donation) => {
    const matchesSearch =
      donation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      donation.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      filterCategory === "all" ||
      donation.category.toLowerCase() === filterCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  // Claim a donation
  const handleClaim = async (donationId: string) => {
    const isVerified = ngoProfile?.verificationStatus === 'verified' || user?.isVerified;
    
    if (!isVerified) {
      toast({
        title: "Not Verified",
        description: "You must be verified to claim donations. Please wait for admin approval.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await claimAPI.createClaim({ donationId });
      console.log("Claim created successfully:", response);
      toast({
        title: "Success",
        description: "You have successfully claimed this donation!",
      });
      fetchDonations();
    } catch (err: any) {
      console.error("Claim error:", err);
      toast({ 
        title: "Error", 
        description: err.message || "Could not claim donation",
        variant: "destructive",
      });
    }
  };

  // Check if NGO is verified
  const isNgoVerified = ngoProfile?.verificationStatus === 'verified' || user?.isVerified;

  // Check if donation is claimed
  const isClaimed = (donation: any) => donation.status === 'claimed';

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

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Top Horizontal Status Bar */}
      <div className="w-full flex justify-between items-center bg-card border border-border rounded-lg p-4 shadow-sm">
        <h1 className="text-2xl font-semibold font-heading">
          NGO Dashboard
        </h1>
        <Badge
          variant={isNgoVerified ? "default" : "destructive"}
          className="text-lg px-4 py-2"
        >
          {isNgoVerified ? "✅ Verified NGO" : "⚠️ Verification Pending"}
        </Badge>
      </div>

      {/* Warning message if not verified */}
      {!isNgoVerified && (
        <div className="w-full bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-500" />
          <p className="text-yellow-800 dark:text-yellow-200">
            You must be verified to claim donations. Please wait for admin approval.
          </p>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search donations..."
            className="pl-10 pr-4 py-2 border rounded-lg w-full focus:ring-2 focus:ring-primary"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border px-4 py-2 rounded-lg"
        >
          <option value="all">All Categories</option>
          <option value="food">Food</option>
          <option value="clothes">Clothes</option>
          <option value="medicine">Medicine</option>
          <option value="books">Books</option>
          <option value="others">Others</option>
        </select>
      </div>

      {/* Donations Grid */}
      {loading ? (
        <p className="text-center text-muted-foreground mt-10">Loading donations...</p>
      ) : donations.length === 0 ? (
        <p className="text-center text-muted-foreground mt-10">No donations have been made yet.</p>
      ) : filteredDonations.length === 0 ? (
        <p className="text-center text-muted-foreground mt-10">No donations available right now.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonations.map((donation) => {
            const photoUrl = 
              donation.photos && donation.photos.length > 0
                ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${donation.photos[0]}`
                : '/placeholder.png';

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
                showClaimButton={true}
                showNGOActions={true}
                onClaim={handleClaim}
                isNgoVerified={isNgoVerified}
                isClaimed={isClaimed(donation)} 
                onGiveFeedback={handleGiveFeedback}
                onReport={handleReport}
                onOpenPickupProof={openPickupModal}
                onOpenDeliveryProof={openDeliveryModal}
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

    </div>
  );
};

export default NGODashboard;
