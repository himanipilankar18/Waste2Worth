import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toast } from '@/hooks/use-toast';
import { CalendarIcon, Upload, X, MapPin, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { donationAPI } from '@/services/api';

const AddDonationModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    quantity: '',
    location: '',
    pickupDescription: '',
  });
  const [expiryDate, setExpiryDate] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {  // ✅ Fix type error
          setImagePreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn’t support GPS.",
        variant: "destructive",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude}, ${pos.coords.longitude}`;
        handleInputChange("location", coords);
        // Reverse geocode to show human-readable address in the input
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`, {
          headers: { 'Accept': 'application/json' }
        })
          .then((r) => r.json())
          .then((data) => {
            if (data?.display_name) {
              handleInputChange('location', data.display_name);
            }
          })
          .catch(() => {});
      },
      () => {
        toast({
          title: "Failed to get location",
          description: "Please allow location access or enter manually.",
          variant: "destructive",
        });
      }
    );
  };

  const requiresExpiry = ['food', 'medicine'].includes(formData.category.toLowerCase());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.title || !formData.description || !formData.category || !formData.quantity || !formData.location) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    if (requiresExpiry && !expiryDate) {
      toast({
        title: "Expiry date required",
        description: "Please set an expiry date for food or medicine items.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    if (!imageFile) {
      toast({
        title: "Image required",
        description: "Please upload at least one image of the donation.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const fd = new FormData();
      fd.append("title", formData.title);
      fd.append("description", formData.description);
      fd.append("category", formData.category.toLowerCase());
      fd.append("quantity", formData.quantity);
      fd.append("location", formData.location);
      if (formData.pickupDescription) fd.append("pickupDescription", formData.pickupDescription);
      if (expiryDate) fd.append("expiryDate", expiryDate.toISOString());
      if (imageFile) fd.append("photos", imageFile);

      const response = await donationAPI.createDonation(fd);
      const savedDonation = response.data;
      onAdd(savedDonation);

      toast({
        title: "Donation added successfully! 🎉",
        description: "Your donation is now visible on your dashboard.",
      });

      // Reset form
      setFormData({ title: '', description: '', category: '', quantity: '', location: '', pickupDescription: '' });
      setExpiryDate(null);
      setImagePreview('');
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      onClose();
    } catch (error) {
      toast({
        title: "Error adding donation",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-hero bg-clip-text text-transparent">
            Add New Donation
          </DialogTitle>
          <DialogDescription>
            Fill in the details of your donation to help NGOs find and claim it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Fresh Vegetables, Winter Clothes"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe your donation..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleInputChange('category', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">Food</SelectItem>
                  <SelectItem value="clothing">Clothing</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="medicine">Medicine</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="furniture">Furniture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                placeholder="e.g., 5 kg, 10 pcs"
                value={formData.quantity}
                onChange={(e) => handleInputChange('quantity', e.target.value)}
              />
            </div>
          </div>

          {requiresExpiry && (
            <div className="space-y-2">
              <Label>Expiry Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !expiryDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {expiryDate ? format(expiryDate, "PPP") : "Pick expiry date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={expiryDate}
                    onSelect={setExpiryDate}
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="location">Pickup Location</Label>
            <div className="flex space-x-2">
              <Input
                id="location"
                placeholder="e.g., 123 Main St"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
              />
              <Button type="button" variant="outline" onClick={handleUseGPS}>
                <MapPin className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pickupDescription">Pickup Location / Pickup Description</Label>
            <Input
              id="pickupDescription"
              placeholder="Enter Pickup Location or Nearby Landmark"
              value={formData.pickupDescription}
              onChange={(e) => handleInputChange('pickupDescription', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Photo</Label>
            <div className="flex items-center space-x-4">
              <Input
                ref={fileInputRef}
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
              <Upload className="w-5 h-5 text-muted-foreground" />
            </div>
            {imagePreview && (
              <div className="relative inline-block mt-2">
                <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover rounded-lg border" />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full"
                  onClick={() => {
                    setImagePreview('');
                    setImageFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-[#8ECF8F] hover:bg-[#9EDF9F] text-black">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Donation'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddDonationModal;
