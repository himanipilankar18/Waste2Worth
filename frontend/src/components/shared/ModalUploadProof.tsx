import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ModalUploadProofProps {
  isOpen: boolean;
  title: string;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (files: File[]) => Promise<void> | void;
}

const ModalUploadProof = ({ isOpen, title, loading, onClose, onSubmit }: ModalUploadProofProps) => {
  const [files, setFiles] = useState<File[]>([]);

  const handleSubmit = async () => {
    await onSubmit(files);
    setFiles([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(o) => (!loading ? onClose() : null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Upload proof images to confirm the action</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
          />
          {files.length > 0 && (
            <p className="text-sm text-muted-foreground">{files.length} file(s) selected</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || files.length === 0}>
            {loading ? "Uploading..." : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModalUploadProof;
