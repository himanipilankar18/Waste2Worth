import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import DonationCard from "@/components/shared/DonationCard";
import FeedbackModal from "@/components/shared/FeedbackModal";
import ReportModal from "@/components/shared/ReportModal";
import { toast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Search, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DonationDetailModal from "@/components/shared/DonationDetailModal";
import { donationAPI, claimAPI, ngoAPI, feedbackAPI, reportAPI } from "@/services/api";
import ModalUploadProof from "@/components/shared/ModalUploadProof";
import ModalUploadDeliveryWithRating from "@/components/shared/ModalUploadDeliveryWithRating";
import DonationCardSkeleton from "@/components/shared/DonationCardSkeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


const NGODashboard = () => {
  const { user } = useAuth();
  const [donations, setDonations] = useState<any[]>([]);
  const [ngoProfile, setNgoProfile] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("available");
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
      // Refresh immediately to sync with donor dashboard
      await fetchDonations();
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
      await fetchDonations();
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
    // Auto-refresh every 10 seconds to keep dashboards in sync
    const interval = setInterval(() => {
      fetchDonations();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Filter donations based on active tab
  const getFilteredDonations = () => {
    let filtered = donations;

    // Filter by tab
    if (activeTab === "available") {
      filtered = filtered.filter((donation) => donation.status === "available");
    } else if (activeTab === "claimed") {
      filtered = filtered.filter(
        (donation) =>
          donation.claimedBy?._id === user?.id ||
          donation.claimedBy === user?.id
      ).filter(
        (donation) =>
          donation.status === "claimed" ||
          donation.status === "picked_up" ||
          donation.status === "delivered"
      );
    } else if (activeTab === "expiring") {
      const twoDaysFromNow = new Date();
      twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
      filtered = filtered.filter((donation) => {
        const isFoodOrMedicine = donation.category === "food" || donation.category === "medicine";
        const isAvailable = donation.status === "available";
        const hasExpiry = donation.expiryDate;
        if (!hasExpiry || !isFoodOrMedicine || !isAvailable) return false;
        const expiryDate = new Date(donation.expiryDate);
        return expiryDate <= twoDaysFromNow && expiryDate > new Date();
      });
    }

    // Apply search and category filters
    return filtered.filter((donation) => {
      const matchesSearch =
        donation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        donation.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        filterCategory === "all" ||
        donation.category.toLowerCase() === filterCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  };

  const filteredDonations = getFilteredDonations();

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

  return (
    <div className="min-h-screen bg-[#111315]">
      <div className="container mx-auto px-8 py-10 flex flex-col gap-8">
        {/* Top Header with Verification Badge */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-medium text-[#ECECEC]">
            NGO Dashboard
          </h1>
          {isNgoVerified && (
            <div className="flex items-center gap-2 bg-[#171A1C] text-[#8ECF8F] border border-[#8ECF8F]/30 px-4 py-1.5 rounded-full text-sm shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>Verified NGO</span>
            </div>
          )}
        </div>

        {/* Warning message if not verified */}
        {!isNgoVerified && (
          <div className="w-full bg-[#171A1C] border border-[#262C35] rounded-xl p-4 flex items-center gap-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-[#D4A44C]" />
            <p className="text-[#ECECEC]">
              You must be verified to claim donations. Please wait for admin approval.
            </p>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-[#171A1C] border border-[#262C35] grid w-full grid-cols-3">
            <TabsTrigger value="available" className="data-[state=active]:bg-[#8ECF8F] data-[state=active]:text-black">
              Available
            </TabsTrigger>
            <TabsTrigger value="claimed" className="data-[state=active]:bg-[#8ECF8F] data-[state=active]:text-black">
              Claimed
            </TabsTrigger>
            <TabsTrigger value="expiring" className="data-[state=active]:bg-[#8ECF8F] data-[state=active]:text-black">
              Expiring Soon
            </TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="mt-6">
            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-[#94A0AF] w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search donations..."
                  className="pl-10 bg-[#171A1C] border-[#262C35] text-[#ECECEC] placeholder:text-[#94A0AF]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="bg-[#171A1C] border-[#262C35] text-[#ECECEC] w-full md:w-[200px]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-[#171A1C] border-[#262C35]">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="food">Food</SelectItem>
                  <SelectItem value="clothing">Clothing</SelectItem>
                  <SelectItem value="medicine">Medicine</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="furniture">Furniture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Available Donations Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <DonationCardSkeleton key={index} />
                ))}
              </div>
            ) : filteredDonations.length === 0 ? (
              <p className="text-center text-[#94A0AF] mt-10">No available donations found.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDonations.map((donation) => {
                  // Use allImageUrls from backend if available, otherwise build from photos
                  const photoUrl = 
                    (donation.allImageUrls && donation.allImageUrls.length > 0)
                      ? donation.allImageUrls[0]
                      : (donation.photos && donation.photos.length > 0
                          ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${donation.photos[0].startsWith('/') ? donation.photos[0] : '/' + donation.photos[0]}`
                          : donation.imageUrl || '/placeholder.png');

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
                        location: donation.location?.address || donation.location || "Pickup Available",
                        photos: [photoUrl],
                        imageUrl: photoUrl,
                        status: donation.status,
                        donorName: donation.donor?.name || donation.donorName,
                        claimedBy: donation.claimedBy?._id || donation.claimedBy,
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
                      onOpen={() => handleOpenDetail(donation)}
                    />
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="claimed" className="mt-6">
            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-[#94A0AF] w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search claimed donations..."
                  className="pl-10 bg-[#171A1C] border-[#262C35] text-[#ECECEC] placeholder:text-[#94A0AF]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="bg-[#171A1C] border-[#262C35] text-[#ECECEC] w-full md:w-[200px]">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-[#171A1C] border-[#262C35]">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="food">Food</SelectItem>
                  <SelectItem value="clothing">Clothing</SelectItem>
                  <SelectItem value="medicine">Medicine</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="furniture">Furniture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Claimed Donations Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <DonationCardSkeleton key={index} />
                ))}
              </div>
            ) : filteredDonations.length === 0 ? (
              <p className="text-center text-[#94A0AF] mt-10">No claimed donations yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDonations.map((donation) => {
                  // Use allImageUrls from backend if available, otherwise build from photos
                  const photoUrl = 
                    (donation.allImageUrls && donation.allImageUrls.length > 0)
                      ? donation.allImageUrls[0]
                      : (donation.photos && donation.photos.length > 0
                          ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${donation.photos[0].startsWith('/') ? donation.photos[0] : '/' + donation.photos[0]}`
                          : donation.imageUrl || '/placeholder.png');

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
                        location: donation.location?.address || donation.location || "Pickup Available",
                        photos: [photoUrl],
                        imageUrl: photoUrl,
                        status: donation.status,
                        donorName: donation.donor?.name || donation.donorName,
                        claimedBy: donation.claimedBy?._id || donation.claimedBy,
                      }}
                      showClaimButton={false}
                      showNGOActions={true}
                      onClaim={handleClaim}
                      isNgoVerified={isNgoVerified}
                      isClaimed={isClaimed(donation)} 
                      onGiveFeedback={handleGiveFeedback}
                      onReport={handleReport}
                      onOpenPickupProof={openPickupModal}
                      onOpenDeliveryProof={openDeliveryModal}
                      onOpen={() => handleOpenDetail(donation)}
                    />
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="expiring" className="mt-6">
            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-[#94A0AF] w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search expiring donations..."
                  className="pl-10 bg-[#171A1C] border-[#262C35] text-[#ECECEC] placeholder:text-[#94A0AF]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Expiring Soon Donations Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <DonationCardSkeleton key={index} />
                ))}
              </div>
            ) : filteredDonations.length === 0 ? (
              <p className="text-center text-[#94A0AF] mt-10">No donations expiring soon.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDonations.map((donation) => {
                  // Use allImageUrls from backend if available, otherwise build from photos
                  const photoUrl = 
                    (donation.allImageUrls && donation.allImageUrls.length > 0)
                      ? donation.allImageUrls[0]
                      : (donation.photos && donation.photos.length > 0
                          ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'}${donation.photos[0].startsWith('/') ? donation.photos[0] : '/' + donation.photos[0]}`
                          : donation.imageUrl || '/placeholder.png');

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
                        location: donation.location?.address || donation.location || "Pickup Available",
                        photos: [photoUrl],
                        imageUrl: photoUrl,
                        status: donation.status,
                        donorName: donation.donor?.name || donation.donorName,
                        claimedBy: donation.claimedBy?._id || donation.claimedBy,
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
                      onOpen={() => handleOpenDetail(donation)}
                    />
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>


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
          onClaim={handleClaim}
          onFeedback={handleGiveFeedback}
          onReport={handleReport}
          onRefresh={fetchDonations}
        />
      </div>
    </div>
  );
};

export default NGODashboard;
