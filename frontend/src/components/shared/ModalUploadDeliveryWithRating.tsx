import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";

interface ModalUploadDeliveryWithRatingProps {
  isOpen: boolean;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (files: File[], rating: number, feedback: string) => Promise<void> | void;
}

const ModalUploadDeliveryWithRating = ({ isOpen, loading, onClose, onSubmit }: ModalUploadDeliveryWithRatingProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async () => {
    if (rating === 0) {
      alert("Please provide a rating (1-5 stars)");
      return;
    }
    await onSubmit(files, rating, feedback);
    setFiles([]);
    setRating(0);
    setFeedback("");
  };

  const handleClose = () => {
    if (!loading) {
      setFiles([]);
      setRating(0);
      setFeedback("");
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Delivery Proof & Rate Donor</DialogTitle>
          <DialogDescription>Upload delivery proof images and provide a rating for the donor</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-2 block">Delivery Proof Images</Label>
            <Input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            {files.length > 0 && (
              <p className="text-sm text-muted-foreground mt-1">{files.length} file(s) selected</p>
            )}
          </div>

          <div>
            <Label className="text-sm font-medium">Rating (Required)</Label>
            <div className="flex gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none"
                  disabled={loading}
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="feedback" className="text-sm font-medium">
              Feedback (Optional)
            </Label>
            <Textarea
              id="feedback"
              placeholder="Share your experience with this donor..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={3}
              className="mt-2"
              disabled={loading}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || rating === 0}
            className="bg-primary hover:bg-primary/90"
          >
            {loading ? "Submitting..." : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModalUploadDeliveryWithRating;

